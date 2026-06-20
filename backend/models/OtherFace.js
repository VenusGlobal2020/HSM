import mongoose from "mongoose";

const OtherFaceSchema = new mongoose.Schema({

    hs_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "HS",
        required: true,
        index: true
    },

    type :{ 
        type : String,
        required : true,
    },

     image_url: {
        type: String,
        required: true
    },

    // Face embedding stored in MongoDB
    embedding: {
        type: [Number],        // 512 floats
        required: true,
        select: false          // 🔐 VERY IMPORTANT
    },

}, { timestamps: true });

export default mongoose.model("OtherFace", OtherFaceSchema);
