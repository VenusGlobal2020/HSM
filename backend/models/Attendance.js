import mongoose from "mongoose";

const AttendanceSchema = new mongoose.Schema(
    {
        hs_id: { type: mongoose.Schema.Types.ObjectId, ref: 'HS' },
        hs_no: { type: String },
        name: {
            type: String,
            required: true,
            trim: true,
        },

        pno: {
            type: String,
            required: true,
            trim: true,
        },

        hs_present: {
            type: Boolean,
            default: false,
        },

        officer_img_url: {
            type: String,
            required: true,
        },

        hs_img_url: {
            type: String,
        },
        lat: { type: Number, required: true },
        long: { type: Number, required: true },
        // status: { type: Boolean, default: false },
        text: { type: String },
        created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Attendance", AttendanceSchema);
