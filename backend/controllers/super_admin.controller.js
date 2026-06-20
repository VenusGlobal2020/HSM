import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createSuperAdmin = async (req, res) => {
    try {
        const loggedInUser = req.user; // from protect middleware

        // Check if logged-in user is master
        if (loggedInUser.role !== "master") {
            return res.status(403).json({ message: "Only master can create super admins" });
        }

        const { username, password, address, expiry } = req.body;

        if (!username || !password || !expiry) {
            return res.status(400).json({ message: "username, password, expiry are required" });
        }

        // Check duplicate username
        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(400).json({ message: "Username already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new Super Admin
        const newSuperAdmin = await User.create({
            username,
            password: hashedPassword,
            address,
            role: "super_admin",
            expiry,
        });

        res.status(201).json({
            message: "Super Admin created successfully",
            user: {
                id: newSuperAdmin._id,
                username: newSuperAdmin.username,
                role: newSuperAdmin.role,
            }
        });

    } catch (error) {
        console.error("Error creating super admin:", error);
        res.status(500).json({ message: "Server error", error });
    }
};


export const getSuperAdminUsers = async (req, res) => {
    try {
        const superAdmin = req.user;

        if (superAdmin.role !== "super_admin") {
            return res.status(403).json({ message: "Access denied. Only super_admin allowed." });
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
                // { base_parent: superAdmin._id },  // base admins created by this super admin
                { super_parent: superAdmin._id }  // admins under this super admin tree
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
        console.error("Fetch super admin descendants error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

export const getAllSuperAdmins = async (req, res) => {
    try {
        const master = req.user;

        if (master.role !== "master") {
            return res.status(403).json({ message: "Only master can access this." });
        }

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Search query (normalize)
        const search = (req.query.search || "").trim().toLowerCase();

        const searchFilter = search
            ? {
                  $or: [
                      { username: { $regex: search, $options: "i" } },
                      { address: { $regex: search, $options: "i" } }
                  ]
              }
            : {};

        // Only super admins whose super_parent = master._id
        const filter = {
            role: "super_admin",
            ...searchFilter
        };

        const superAdmins = await User.find(filter)
            .select("-password")
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await User.countDocuments(filter);

        res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            superAdmins
        });

    } catch (error) {
        console.error("Fetching super admins error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

export const updateSuperAdminExpiry = async (req, res) => {
    try {
        const master = req.user;
        if (master.role !== "master") {
            return res.status(403).json({ message: "Only master can update expiry" });
        }

        const { superAdminId, expiry } = req.body;

        if (!superAdminId || !expiry) {
            return res.status(400).json({ message: "superAdminId and expiry are required" });
        }

        const superAdmin = await User.findById(superAdminId);

        if (!superAdmin || superAdmin.role !== "super_admin") {
            return res.status(404).json({ message: "Super Admin not found" });
        }

        // Update super_admin expiry
        superAdmin.expiry = expiry;
        await superAdmin.save();

        // Update all descendants of super admin
        await User.updateMany(
            {
                $or: [
                    { super_parent: superAdminId }, // admins under the tree
                ]
            },
            { $set: { expiry: expiry } }
        );

        res.status(200).json({
            message: "Expiry updated for super admin and all descendants",
            newExpiry: expiry
        });

    } catch (error) {
        console.error("Expiry update error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

export const masterChangeSuperAdminPassword = async (req, res) => {
    try {
        const master = req.user;

        if (master.role !== "master") {
            return res.status(403).json({ message: "Only master can change passwords" });
        }

        const { superAdminId, newPassword } = req.body;

        if (!superAdminId || !newPassword) {
            return res
                .status(400)
                .json({ message: "superAdminId and newPassword are required" });
        }

        const superAdmin = await User.findById(superAdminId);

        if (!superAdmin || superAdmin.role !== "super_admin") {
            return res.status(404).json({ message: "Super admin not found" });
        }

        const hashed = await bcrypt.hash(newPassword, 10);

        superAdmin.password = hashed;
        await superAdmin.save();

        res.status(200).json({
            message: "Super admin password updated successfully",
        });
    } catch (error) {
        console.error("Master password change error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};

export const superAdminChangePassword = async (req, res) => {
    try {
        const superAdmin = req.user;

        if (superAdmin.role !== "super_admin") {
            return res.status(403).json({ message: "Only super_admin can change passwords" });
        }

        const { userId, newPassword } = req.body;

        if (!userId || !newPassword) {
            return res.status(400).json({ message: "userId and newPassword are required" });
        }

        const user = await User.findById(userId);

        if (!user) return res.status(404).json({ message: "User not found" });

        // Ensure the target is base_admin or admin only
        if (!["base_admin", "admin"].includes(user.role)) {
            return res.status(403).json({ message: "super_admin can change only base_admin and admin passwords" });
        }

        // Check hierarchy
        // base_admin: super_parent == superAdmin._id
        // admin: admin.base_parent belongs to a base_admin whose super_parent == superAdmin._id

        // if (user.role === "base_admin") {
        //     if (String(user.super_parent) !== String(superAdmin._id)) {
        //         return res.status(403).json({ message: "This base_admin does not belong to you" });
        //     }
        // }

        // if (user.role === "admin") {
        //     // find the base admin parent
        //     if (!user.base_parent) {
        //         return res.status(403).json({ message: "This admin has no base_parent" });
        //     }

        //     const baseAdmin = await User.findById(user.base_parent);

        //     if (!baseAdmin || baseAdmin.role !== "base_admin") {
        //         return res.status(403).json({ message: "Invalid admin hierarchy" });
        //     }

        //     if (String(baseAdmin.super_parent) !== String(superAdmin._id)) {
        //         return res.status(403).json({ message: "This admin does not belong to your hierarchy" });
        //     }
        // }

        if (String(user.super_parent) !== String(superAdmin._id)) {
                return res.status(403).json({ message: "This base_admin does not belong to you" });
            }

        const hashed = await bcrypt.hash(newPassword, 10);

        user.password = hashed;
        await user.save();

        res.status(200).json({ message: "Password updated successfully" });

    } catch (error) {
        console.error("super_admin password change error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};
