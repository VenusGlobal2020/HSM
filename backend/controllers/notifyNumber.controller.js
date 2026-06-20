import User from "../models/User.js";

// A thana realistically only needs a handful of numbers (station officers,
// SHO, control room, etc.) - capping this prevents accidental runaway lists
// and keeps every status-change notification batch fast.
const MAX_NOTIFY_NUMBERS = 20;

const E164_REGEX = /^\+[1-9]\d{7,14}$/;

/* GET /api/notify-numbers - list the logged-in thana's own numbers */
export const getNotifyNumbers = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("notify_numbers");
        return res.status(200).json({ numbers: user.notify_numbers || [] });
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch notification numbers" });
    }
};

/* POST /api/notify-numbers - add a number to the logged-in thana's list */
export const addNotifyNumber = async (req, res) => {
    try {
        const { phone, label } = req.body;

        if (!phone || !E164_REGEX.test(phone.trim())) {
            return res.status(400).json({
                message: "Enter a valid phone number in international format, e.g. +919876543210",
            });
        }

        const user = await User.findById(req.user._id);

        if (user.notify_numbers.length >= MAX_NOTIFY_NUMBERS) {
            return res.status(400).json({ message: `You can add up to ${MAX_NOTIFY_NUMBERS} numbers only` });
        }

        if (user.notify_numbers.some((n) => n.phone === phone.trim())) {
            return res.status(400).json({ message: "This number is already in your list" });
        }

        user.notify_numbers.push({ phone: phone.trim(), label: (label || "").trim() });
        await user.save();

        return res.status(201).json({ message: "Number added", numbers: user.notify_numbers });
    } catch (error) {
        return res.status(500).json({ message: "Failed to add number" });
    }
};

/* DELETE /api/notify-numbers/:phone - remove a number from the logged-in thana's list */
export const removeNotifyNumber = async (req, res) => {
    try {
        const { phone } = req.params;

        const user = await User.findById(req.user._id);
        user.notify_numbers = user.notify_numbers.filter((n) => n.phone !== decodeURIComponent(phone));
        await user.save();

        return res.status(200).json({ message: "Number removed", numbers: user.notify_numbers });
    } catch (error) {
        return res.status(500).json({ message: "Failed to remove number" });
    }
};
