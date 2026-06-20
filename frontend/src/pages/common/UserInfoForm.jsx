import { useState } from 'react';
import { User, MapPin, Phone, Mail, Hash, Check, Loader2, LocateFixed } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function UserInfoForm() {
    const nav = useNavigate()
    const { user, setUser, logout,fetchUserInfo } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        pincode: '',
        phone: '',
        email: '',
        img: null,
        lat_long:'',
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.address.trim()) newErrors.address = 'Address is required';
        if (!formData.pincode.trim()) newErrors.pincode = 'Pincode is required';
        else if (!/^\d{6}$/.test(formData.pincode)) newErrors.pincode = 'Invalid pincode';
        if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
        else if (!/^\d{10}$/.test(formData.phone)) newErrors.phone = 'Invalid phone number';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email';
        if (!formData.img) newErrors.img = 'Image is required';
        if (!formData.lat_long) newErrors.lat_long = "Latitude and Longitude points are required"

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // const handleSubmit = async (e) => {
    //     e.preventDefault();

    //     if (!validate()) return;

    //     setLoading(true);

    //     try {
    //         // Simulating API call - Replace with actual axios call
    //         // const response = await axios.post('/api/user-info', formData, {
    //         //   headers: {
    //         //     'Authorization': `Bearer ${token}`
    //         //   }
    //         // });

    //         await new Promise(resolve => setTimeout(resolve, 2000));

    //         setSuccess(true);
    //         setTimeout(() => {
    //             setSuccess(false);
    //             // Reset form
    //             setFormData({
    //                 name: '',
    //                 address: '',
    //                 pincode: '',
    //                 phone: '',
    //                 email: ''
    //             });
    //         }, 2000);

    //     } catch (error) {
    //         console.error('Error:', error);
    //     } finally {
    //         setLoading(false);
    //     }
    // };
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);

        try {
            const form = new FormData();
            form.append("name", formData.name);
            form.append("address", formData.address);
            form.append("pincode", formData.pincode);
            form.append("phone", formData.phone);
            form.append("email", formData.email);
            form.append("lat_long", formData.lat_long);

            if (formData.img) {
                form.append("img", formData.img); // ⭐ image added
            }

            const { data } = await api.post("/user-info/create", form);
            setFormData({
                name: '',
                address: '',
                pincode: '',
                phone: '',
                email: '',
                lat_long:'',
                img: null
            });
            let updatedUser = { ...user }
            updatedUser.is_verified = true;
            setUser(updatedUser)
            fetchUserInfo()
            nav("/")

        } catch (error) {
            toast.error(error.response.data.message || "Server Error");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        nav("/login");
    };

    return (
        <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-4xl mx-auto"
            >
                <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 sm:px-8 py-8">
                        <h1 className="text-2xl sm:text-3xl font-bold text-white">Complete Your Profile</h1>
                        <p className="text-orange-100 mt-2">Please provide your information to verify your account</p>
                        <button
                            onClick={handleLogout}
                            className="w-fit mt-3 p-3 text-sm font-medium text-red-600 hover:text-white bg-red-100 hover:bg-red-500 transition-all rounded-lg py-2"
                        >
                            Logout
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 sm:p-8">
                        {/* Form Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Name */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">
                                    {user?.role === "super_admin" ? "Full Name" : user?.role === "base_admin" ? "Thana Name" : "Chowki Name"}
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className={`w-full pl-11 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${errors.name ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'
                                            }`}
                                        placeholder="Enter your full name"
                                    />
                                </div>
                                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                            </div>

                            {/* Address */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">Address</label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        rows="3"
                                        className={`w-full pl-11 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all resize-none ${errors.address ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'
                                            }`}
                                        placeholder="Enter your complete address"
                                    />
                                </div>
                                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
                            </div>

                            {/* Pincode */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">Pincode</label>
                                <div className="relative">
                                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        maxLength="6"
                                        className={`w-full pl-11 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${errors.pincode ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'
                                            }`}
                                        placeholder="123456"
                                    />
                                </div>
                                {errors.pincode && <p className="mt-1 text-sm text-red-600">{errors.pincode}</p>}
                            </div>
                            {/* Lat - Long */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">Lat-Long</label>
                                <div className="relative">
                                    <LocateFixed  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <input
                                        type="text"
                                        name="lat_long"
                                        value={formData.lat_long}
                                        onChange={handleChange}
                                        className={`w-full pl-11 pr-24 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${errors.pincode ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'
                                            }`}
                                        placeholder="27.466,67.8765"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!navigator.geolocation) {
                                                toast.error("इस ब्राउज़र में लोकेशन उपलब्ध नहीं है");
                                                return;
                                            }
                                            navigator.geolocation.getCurrentPosition(
                                                (pos) => {
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        lat_long: `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`,
                                                    }));
                                                    toast.success("लोकेशन प्राप्त हो गई");
                                                },
                                                () => toast.error("लोकेशन प्राप्त नहीं हो सकी, कृपया अनुमति दें")
                                            );
                                        }}
                                        className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-md bg-orange-100 dark:bg-accent-900/30 px-2.5 py-1.5 text-xs font-medium text-orange-700 dark:text-accent-300 hover:bg-orange-200"
                                    >
                                        <LocateFixed size={13} /> लोकेट करें
                                    </button>
                                </div>
                                {errors.lat_long && <p className="mt-1 text-sm text-red-600">{errors.lat_long}</p>}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        maxLength="10"
                                        className={`w-full pl-11 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${errors.phone ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'
                                            }`}
                                        placeholder="9876543210"
                                    />
                                </div>
                                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                            </div>

                            {/* Email */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={`w-full pl-11 pr-4 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all ${errors.email ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'
                                            }`}
                                        placeholder="your.email@example.com"
                                    />
                                </div>
                                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                            </div>

                            {/* Image Upload */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 dark:text-ink-200 mb-2">Upload Profile Image</label>
                                <input
                                    type="file"
                                    name="img"
                                    accept="image/*"
                                    onChange={(e) => {
                                        setFormData(prev => ({ ...prev, img: e.target.files[0] }));
                                        if (errors[e.target.name]) {
                                            setErrors(prev => ({ ...prev, [e.target.name]: '' }));
                                        }
                                    }}
                                    className={`w-fit border-2 border-gray-200 dark:border-ink-800 rounded-lg p-3  ${errors.img ? 'border-red-300' : 'border-gray-200 dark:border-ink-800'} `}
                                />
                                {errors.img && <p className="mt-1 text-sm text-red-600">{errors.img}</p>}
                            </div>

                        </div>

                        {/* Submit Button */}
                        <div className="mt-8">
                            <button
                                type="submit"
                                disabled={loading || success}
                                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Submitting...
                                    </>
                                ) : success ? (
                                    <>
                                        <Check className="w-5 h-5" />
                                        Submitted Successfully!
                                    </>
                                ) : (
                                    'Complete Verification'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}