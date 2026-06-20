import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
    _id:false,
    address: String,
    district: String,
    state: String,
    lat_long: String,
});

const criminalSchema = new mongoose.Schema({
    _id:false,
    case_no: String,
    dhara: String,
    remark: String,
});

const HSSchema = new mongoose.Schema({

    hs_no: { type: String, required: true, unique: true },

    name: { type: String, required: true },

    address : addressSchema,

    criminal : [criminalSchema],

    admin_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    super_parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    hs_document: { type: String },

    // Custody status. Defaults to "bailed" for every new HS record.
    // Only the thana (base_admin) that created the record may toggle this -
    // doing so triggers a WhatsApp alert to that thana's configured
    // notification numbers (see User.notify_numbers).
    status: {
        type: String,
        enum: ["bailed", "in_prison"],
        default: "bailed",
    },
    status_updated_at: { type: Date },
    status_updated_by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

}, { timestamps: true });



export default mongoose.model("HS", HSSchema);


