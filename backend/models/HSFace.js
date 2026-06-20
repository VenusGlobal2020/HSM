import mongoose from "mongoose";

const HSFaceSchema = new mongoose.Schema({

    hs_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "HS",
        required: true,
        index: true
    },

    image_url: {
        type: String,
        required: true
    },

    // DO NOT expose this accidentally
    // Face embedding stored in MongoDB
    embedding: {
        type: [Number],        // 512 floats
        required: true,
        select: false          // 🔐 VERY IMPORTANT
    },

}, { timestamps: true });

export default mongoose.model("HSFace", HSFaceSchema);
