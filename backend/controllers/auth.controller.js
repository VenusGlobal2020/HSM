import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import UserInfo from "../models/UserInfo.js";

// Generate JWT
const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,   // or your preferred expiry
    });
};

const cookieOpts = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});

export const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password)
            return res.status(400).json({ message: "Username & password required" });

        // find user
        const user = await User.findOne({ username });
        if (!user)
            return res.status(404).json({ message: "User not found" });

        // check expiry
        if (user.expiry && new Date(user.expiry) < new Date()) {
            return res.status(403).json({ message: "Account expired. Please contact support team" });
        }
        // validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Invalid credentials" });

        let superParentName;
        if(user.super_parent){
            superParentName = await UserInfo.findOne({user_id : user.super_parent}).select('name');
        }
        // create token
        const token = signToken(user._id);

        // send token cookie
        res.cookie("token", token, cookieOpts());

        return res.status(200).json({
            message: "Logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
                is_verified:user.is_verified,
                super_parent: superParentName,
                // base_parent: user.base_parent,
                // expiry: user.expiry
            },
            token
        });

    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

export const logout = async (req, res, next) => {
  res.clearCookie('token', cookieOpts());
  res.json({ message: 'Logged out' });
};

// Returns the currently authenticated user based on the session cookie/token.
// Used by the frontend on app load / refresh to rehydrate the session
// without forcing the user back to the login screen.
export const getMe = async (req, res) => {
    try {
        const user = req.user; // populated by `protect` middleware

        let superParentName;
        if (user.super_parent) {
            superParentName = await UserInfo.findOne({ user_id: user.super_parent }).select('name');
        }

        return res.status(200).json({
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
                is_verified: user.is_verified,
                super_parent: superParentName,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};
