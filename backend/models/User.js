import mongoose, { Schema } from "mongoose";

const notifyNumberSchema = new Schema({
    _id: false,
    phone: { type: String, required: true }, // E.164 format, e.g. +919876543210
    label: { type: String, default: "" },     // optional friendly name
    added_at: { type: Date, default: Date.now },
});

const userSchema = new Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['master', 'master_admin', 'super_admin', 'base_admin', 'admin',"view_admin"], required: true },
    super_parent: { type: Schema.Types.ObjectId, ref: 'User' }, // super parent
    base_parent: { type: Schema.Types.ObjectId, ref: 'User' }, // base parent
    created_by : { type: Schema.Types.ObjectId, ref: 'User' },
    is_verified:{type:Boolean , default: false},
    expiry: { type: Date, required: true }, // expiry date for this account
    createdAt: { type: Date, default: Date.now },

    // WhatsApp numbers to notify whenever an HS record created by this
    // thana (base_admin) has its custody status toggled. Only meaningful
    // for base_admin accounts, but kept generic on the schema.
    notify_numbers: { type: [notifyNumberSchema], default: [] },
}, {
    // Add toObject and toJSON options to include virtuals
    toObject: { virtuals: true },
    toJSON: { virtuals: true }
});

// Virtual property to link User to UserInfo
userSchema.virtual('userInfo', {
    ref: 'UserInfo',
    localField: '_id',
    foreignField: 'user_id',
    justOne: true // A user has only one UserInfo document
});

export default  mongoose.model('User', userSchema);
