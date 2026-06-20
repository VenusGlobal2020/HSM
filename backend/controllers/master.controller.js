import User from "../models/User.js";



export const getAllUsersExceptMaster = async (req, res) => {
    try {

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Search query
        const search = (req.query.search || "").trim().toLowerCase();

        const searchFilter = search
            ? {
                $or: [
                    { username: { $regex: search, $options: "i" } },
                    { role: { $regex: search, $options: "i" } },
                ]
            }
            : {};

        // Fetch all users except "master" and "master_admin"
        const filter = {
            role: { $nin: ["master", "master_admin"] },
            ...searchFilter
        };

        const users = await User.find(filter)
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
            users
        });

    } catch (error) {
        console.error("Fetching users error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};
