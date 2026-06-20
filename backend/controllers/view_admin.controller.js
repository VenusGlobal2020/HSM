import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createViewAdmin = async (req, res) => {
    try {
        const loggedInUser = req.user;

        const { username, password } = req.body;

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

        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 30);
        let newAdmin;

        if (loggedInUser.role === "super_admin") {
            // Create Admin
            newAdmin = await User.create({
                username,
                password: hashedPassword,
                address: loggedInUser.address || "",
                super_parent: loggedInUser._id,
                role: "view_admin",
                is_verified: true,
                created_by: loggedInUser._id,           // direct parent
                expiry: expiryDate,
            });
        } else {
            newAdmin = await User.create({
                username,
                password: hashedPassword,
                address: loggedInUser.address || "",
                super_parent: loggedInUser.super_parent,
                role: "view_admin",
                is_verified: true,
                created_by: loggedInUser._id,           // direct parent
                expiry: expiryDate,
            });
        }



        res.status(201).json({
            message: "View Admin created successfully",
            user: {
                id: newAdmin._id,
                username: newAdmin.username,
                role: newAdmin.role,
                expiry: newAdmin.expiry
            }
        });

    } catch (error) {
        console.error("Error creating admin:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

export const getViewAdmins = async (req, res) => {
    try {
        const baseAdmin = req.user;

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Search Query (normalize)
        const search = (req.query.search || "").trim().toLowerCase();

        // Match username or address
        const searchFilter = search
            ? {
                $or: [
                    { username: { $regex: search, $options: "i" } },
                    { address: { $regex: search, $options: "i" } }
                ]
            }
            : {};

        // Descendant filter
        const filter = {
            $and: [
                // { base_parent: baseAdmin._id },  // base admins created by this base admin
                { created_by: baseAdmin._id }  // admins under this base admin tree
            ],
            ...searchFilter
        };

        // Query
        const users = await User.find(filter)
            .select("-password")
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        // Total count
        const total = await User.countDocuments(filter);

        res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            users
        });

    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
};

