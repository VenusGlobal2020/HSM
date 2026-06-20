import mongoose from "mongoose";

// Define the schema for a single change object
const ChangeDetailSchema = new mongoose.Schema({
    field: { type: String, required: true },
    action: { 
        type: String, 
        enum: ['EDIT', 'ADD', 'DELETE'], 
        required: true 
    },
    old_value: { type: mongoose.Schema.Types.Mixed },
    new_value: { type: mongoose.Schema.Types.Mixed },
}, { _id: false }); // We don't need an ObjectId for each change item

const EditHistorySchema = new mongoose.Schema({
    dossier_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Dossier",
        required: true
    },

    edited_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Who edited: name, pno, phone, image
    editor_details: {
        name: String,
        pno: String,
        phone: String,
        live_image_url: String, // store cloudinary image
    },

    // 🔑 The key change: Store all individual changes in an array of objects
    changes: {
        type: [ChangeDetailSchema], // Array of ChangeDetailSchema documents
        required: true
    },

}, { timestamps: true });

export default mongoose.model("EditHistory", EditHistorySchema);