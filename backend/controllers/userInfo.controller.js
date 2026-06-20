import UserInfo from "../models/UserInfo.js";
import User from "../models/User.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

// ---------------- CREATE USER INFO ----------------
export const createUserInfo = async (req, res) => {
    try {
        const { name, address, pincode, phone, email,lat_long } = req.body;

        let img_url = null;
        if (req.files?.img) {
            img_url = await uploadToCloudinary(req.files.img, "user_info");
        }

        const userInfo = await UserInfo.create({
            user_id: req.user._id,
            name,
            address,
            pincode,
            phone,
            lat_long,
            email,
            img_url
        });

        await User.findByIdAndUpdate(req.user._id, { is_verified: true });

        res.status(201).json({ success: true, data: userInfo });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to create user info" });
    }
};


// ---------------- GET USER INFO (LOGGED IN USER) ----------------
export const getMyUserInfo = async (req, res) => {
    try {
        const userInfo = await UserInfo.findOne({ user_id: req.user._id });

        if (!userInfo)
            return res.status(404).json({ message: "User info not found" });

        res.json({ success: true, data: userInfo });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Unable to fetch user info" });
    }
};


// ---------------- GET USER INFO BY PARAMS ID ----------------
export const getUserInfoById = async (req, res) => {
    try {
        const userInfo = await UserInfo.findOne({ user_id: req.params.id });

        if (!userInfo)
            return res.status(404).json({ message: "User info not found" });

        res.json({ success: true, data: userInfo });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Unable to fetch user info" });
    }
};


// ---------------- EDIT USER INFO (ONLY phone,email,img_url) ----------------
export const editUserInfo = async (req, res) => {
    try {
        const { phone, email } = req.body;

        let img_url = undefined;

        if (req.files?.img) {
            img_url = await uploadToCloudinary(req.files.img, "user_info");
        }

        const dataToUpdate = {};
        if (phone) dataToUpdate.phone = phone;
        if (email) dataToUpdate.email = email;
        if (img_url) dataToUpdate.img_url = img_url;

        const updated = await UserInfo.findOneAndUpdate(
            { user_id: req.user._id },
            dataToUpdate,
            { new: true }
        );

        if (!updated)
            return res.status(404).json({ message: "User info not found" });

        res.json({ success: true, data: updated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to update user info" });
    }
};
