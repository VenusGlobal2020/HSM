import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createBaseAdmin = async (req, res) => {
    try {
        const loggedInUser = req.user; // super_admin

        if (loggedInUser.role !== "super_admin") {
            return res.status(403).json({ message: "Only super_admin can create base_admin" });
        }

        const { username, password, address } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "username and password are required" });
        }

        // Check duplicate user
        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(400).json({ message: "Username already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Base admin must inherit expiry of parent super admin
        const expiryFromParent = loggedInUser.expiry;

        // Create Base Admin
        const newBaseAdmin = await User.create({
            username,
            password: hashedPassword,
            address,
            role: "base_admin",          // current super_admin
            super_parent: loggedInUser._id, // same super parent
            expiry: expiryFromParent,                // parent's expiry
        });

        res.status(201).json({
            message: "Base Admin created successfully",
            user: {
                id: newBaseAdmin._id,
                username: newBaseAdmin.username,
                role: newBaseAdmin.role,
                super_parent: newBaseAdmin.super_parent,
                expiry: newBaseAdmin.expiry,
            }
        });

    } catch (error) {
        console.error("Error creating base admin:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

export const getBaseAdminUsers = async (req, res) => {
    try {
        const baseAdmin = req.user;

        if (baseAdmin.role !== "base_admin") {
            return res.status(403).json({ message: "Access denied. Only base_admin allowed." });
        }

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
                { base_parent: baseAdmin._id }  // admins under this base admin tree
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
