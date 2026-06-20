import mongoose from 'mongoose';

const UserInfoSchema = new mongoose.Schema({

    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    name: { type: String },
    address: { type: String },
    pincode: { type: Number },
    img_url: { type: String },
    phone: { type: Number },
    email: { type: String },
    lat_long: { type: String },

}, { timestamps: true });



export default mongoose.model("UserInfo", UserInfoSchema);
