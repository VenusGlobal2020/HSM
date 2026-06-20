import Attendance from "../models/Attendance.js";
import HS from "../models/HS.js";
import User from "../models/User.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";


// Haversine formula to calculate distance (in meters)
// function calculateDistance(lat1, lon1, lat2, lon2) {
//     function toRad(value) {
//         return (value * Math.PI) / 180;
//     }

//     const R = 6371e3; // meters
//     const dLat = toRad(lat2 - lat1);
//     const dLon = toRad(lon2 - lon1);

//     const a =
//         Math.sin(dLat / 2) * Math.sin(dLat / 2) +
//         Math.cos(toRad(lat1)) *
//         Math.cos(toRad(lat2)) *
//         Math.sin(dLon / 2) *
//         Math.sin(dLon / 2);

//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

//     return R * c; // distance in meters
// }
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (x) => (x * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
}

// export const markAttendance = async (req, res) => {
//     try {
//         const {
//             hs_id,
//             name,
//             pno,
//             hs_present,
//             lat,
//             long,
//             text
//         } = req.body;

//         // Get uploaded file paths
//         const officerImage = req.files?.officer_img
//             ? `/uploads/attendance/officer/${req.files.officer_img[0].filename}`
//             : null;

//         const hsImage = req.files?.hs_img
//             ? `/uploads/attendance/hs/${req.files.hs_img[0].filename}`
//             : null;

//         // 1️⃣ Find HS
//         const hsData = await HS.findById(hs_id);
//         if (!hsData) {
//             return res.status(404).json({ message: "HS not found" });
//         }

//         // 2️⃣ Extract HS lat/long
//         if (!hsData.permanentAddress?.lat_long) {
//             return res.status(400).json({ message: "HS permanent address coordinates missing" });
//         }

//         const [hsLat, hsLong] = hsData.permanentAddress.lat_long
//             .split(",")
//             .map((x) => Number(x.trim()));

//         console.log("Officer:", lat, long);
//         console.log("HS:", hsLat, hsLong);
//         console.log("Difference:", lat - hsLat, long - hsLong);

//         if (!hsLat || !hsLong) {
//             return res.status(400).json({ message: "Invalid HS lat/long" });
//         }

//         // 3️⃣ Calculate distance
//         const distance = calculateDistance(Number(lat), Number(long), hsLat, hsLong);
//         const isWithin200m = distance <= 500;

//         // 5️⃣ Create attendance entry
//         const attendance = await Attendance.create({
//             hs_id,
//             hs_no: hsData.hs_no,
//             name,
//             pno,
//             hs_present,
//             officer_img_url: officerImage,
//             hs_img_url: hsImage,
//             lat,
//             long,
//             text,
//             created_by: req.user._id,
//             status: isWithin200m
//         });

//         console.log(`${distance}m away`);


//         res.status(201).json({
//             message: "Attendance marked successfully",
//             distance: Math.round(distance),
//             withinRange: isWithin200m,
//             attendance
//         });

//     } catch (error) {
//         console.error("Attendance Error:", error);
//         res.status(500).json({ message: "Server error", error });
//     }
// };



export const markAttendance = async (req, res) => {
    try {
        const { hs_id, name, pno, hs_present, lat, long, text } = req.body;

        // Upload images to Cloudinary
        let officerImage = null;
        let hsImage = null;

        if (req.files?.officer_img) {
            officerImage = await uploadToCloudinary(req.files.officer_img, "attendance/officer");
        }
        if (req.files?.hs_img) {
            hsImage = await uploadToCloudinary(req.files.hs_img, "attendance/hs");
        }

        // 1️⃣ Find HS
        const hsData = await HS.findById(hs_id);
        if (!hsData) return res.status(404).json({ message: "HS not found" });

        // 2️⃣ Extract HS lat/long
        // if (!hsData.address?.lat_long) {
        //     return res.status(400).json({ message: "HS  address coordinates missing" });
        // }
        // const [hsLat, hsLong] = hsData.address.lat_long
        //     .split(",")
        //     .map(x => Number(x.trim()));

        // if (!hsLat || !hsLong) return res.status(400).json({ message: "Invalid HS lat/long" });

        // // 3️⃣ Calculate distance
        // const distance = calculateDistance(Number(lat), Number(long), hsLat, hsLong);
        // const isWithin200m = distance <= 500;

        // 4️⃣ Create attendance entry
        const attendance = await Attendance.create({
            hs_id,
            hs_no: hsData.hs_no,
            name,
            pno,
            hs_present,
            officer_img_url: officerImage,
            hs_img_url: hsImage,
            lat,
            long,
            text,
            created_by: req.user._id,
            // status: isWithin200m
        });

        res.status(201).json({
            message: "Attendance marked successfully",
            // withinRange: isWithin200m,
            attendance
        });

    } catch (error) {
        console.error("Attendance Error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};


export const getMyAttendance = async (req, res) => {
    try {
        const userId = req.user._id;

        // ===============================
        // PAGINATION
        // ===============================
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // ===============================
        // SEARCH FILTER
        // ===============================
        const search = req.query.search?.trim();
        let searchFilter = {};

        if (search) {
            searchFilter = {
                $or: [
                    { hs_no: { $regex: search, $options: "i" } },
                    { name: { $regex: search, $options: "i" } },
                    { pno: { $regex: search, $options: "i" } },
                    { text: { $regex: search, $options: "i" } },
                ],
            };
        }

        // ===============================
        // FINAL QUERY
        // ===============================
        const finalQuery = { ...searchFilter, created_by: userId };

        // ===============================
        // GET DATA + PAGINATION
        // ===============================
        const total = await Attendance.countDocuments(finalQuery);

        const data = await Attendance.find(finalQuery)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data,
        });

    } catch (error) {
        console.error("Fetch Attendance Error:", error);
        res.status(500).json({ message: "Server error", error });
    }
};


export const getAttendance = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // ===============================
        // PAGINATION
        // ===============================
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // ===============================
        // SEARCH FILTER
        // ===============================
        const search = req.query.search?.trim();
        let searchFilter = {};

        if (search) {
            searchFilter = {
                $or: [
                    { hs_no: { $regex: search, $options: "i" } },
                    { name: { $regex: search, $options: "i" } },
                    { pno: { $regex: search, $options: "i" } },
                    { text: { $regex: search, $options: "i" } },
                ],
            };
        }

        // ===============================
        // ROLE-BASED FILTER
        // ===============================
        let roleFilter = {};

        if (user.role === "super_admin") {
            // get all HS IDs under user
            const hsList = await HS.find({ super_parent: user._id }).select("_id hs_no");
            const hsIDs = hsList.map((h) => h._id);

            roleFilter = { hs_id: { $in: hsIDs } };

        } else if (user.role === "base_admin") {
            const hsList = await HS.find({
                $or: [
                    { base_parent: user._id },
                    { created_by: user._id }
                ]
            }).select("_id hs_no");

            const hsIDs = hsList.map((h) => h._id);
            roleFilter = { hs_id: { $in: hsIDs } };

        } else if (user.role === "admin") {
            const hsList = await HS.find({ created_by: user._id }).select("_id hs_no");
            const hsIDs = hsList.map((h) => h._id);

            roleFilter = { hs_id: { $in: hsIDs } };
        } else if (user.role === "master_admin") {
            roleFilter = {}
        }

        // ===============================
        // FINAL QUERY
        // ===============================
        const finalQuery = { ...roleFilter, ...searchFilter };

        // ===============================
        // GET DATA + PAGINATION
        // ===============================
        const total = await Attendance.countDocuments(finalQuery);

        const data = await Attendance.find(finalQuery)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data,
        });

    } catch (error) {
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
        });
    }
};

export const getHsAttendance = async (req, res) => {
    try {
        const user = req.user;
        const { id } = req.params

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // ===============================
        // PAGINATION
        // ===============================
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // ===============================
        // FINAL QUERY
        // ===============================
        const finalQuery = { hs_id: id };

        // ===============================
        // GET DATA + PAGINATION
        // ===============================
        const total = await Attendance.countDocuments(finalQuery);

        const data = await Attendance.find(finalQuery)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data,
        });

    } catch (error) {
        res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
        });
    }
};



// export const markAttendance = async (req, res) => {
//     try {
//         const {
//             hs_id,
//             name,
//             pno,
//             hs_present,
//             officer_img_url,
//             hs_img_url,
//             lat,
//             long,
//             text
//         } = req.body;

//         // 1️⃣ Get HS data
//         const hsData = await HS.findById(hs_id);
//         if (!hsData) {
//             return res.status(404).json({ message: "HS not found" });
//         }

//         // 2️⃣ Extract permanent address lat/long
//         if (!hsData.permanentAddress || !hsData.permanentAddress.lat_long) {
//             return res.status(400).json({ message: "HS permanent address coordinates missing" });
//         }

//         const [hsLat, hsLong] = hsData.permanentAddress.lat_long
//             .split(",")
//             .map(v => Number(v.trim()));

//         if (!hsLat || !hsLong) {
//             return res.status(400).json({ message: "Invalid HS permanent address lat/long" });
//         }

//         // 3️⃣ Calculate distance
//         const distance = calculateDistance(lat, long, hsLat, hsLong);

//         // 4️⃣ Check if within 200 meters
//         const isWithin200m = distance <= 200;

//         // 5️⃣ Create attendance record
//         const attendance = await Attendance.create({
//             hs_id,
//             name,
//             pno,
//             hs_present,
//             officer_img_url,
//             hs_img_url,
//             lat,
//             long,
//             text,
//             status: isWithin200m
//         });

//         return res.status(201).json({
//             message: "Attendance marked successfully",
//             distance: Math.round(distance),
//             withinRange: isWithin200m,
//             attendance
//         });

//     } catch (error) {
//         console.error("Attendance Error:", error);
//         res.status(500).json({ message: "Server error", error });
//     }
// };



