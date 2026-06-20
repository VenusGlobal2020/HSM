import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createAdmin = async (req, res) => {
    try {
        const loggedInUser = req.user; // base_admin

        // Role check
        if (loggedInUser.role !== "base_admin") {
            return res.status(403).json({ message: "Only base_admin can create admin" });
        }

        const { username, password, address } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "username and password are required" });
        }

        // Check if username already exists
        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(400).json({ message: "Username already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Admin must inherit expiry from parent base_admin
        const expiryFromParent = loggedInUser.expiry;

        // Create Admin
        const newAdmin = await User.create({
            username,
            password: hashedPassword,
            address,
            role: "admin",
            base_parent: loggedInUser._id,           // direct parent
            super_parent: loggedInUser.super_parent, // inherited chain
            expiry: expiryFromParent,                // inherits expiry
        });

        res.status(201).json({
            message: "Admin created successfully",
            user: {
                id: newAdmin._id,
                username: newAdmin.username,
                role: newAdmin.role,
                base_parent: newAdmin.base_parent,
                super_parent: newAdmin.super_parent,
                expiry: newAdmin.expiry
            }
        });

    } catch (error) {
        console.error("Error creating admin:", error);
        res.status(500).json({ message: "Server error", error });
    }
};
