import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Edit2, Save, X, Camera, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { api } from '../../utils/api';
import { useParams } from 'react-router-dom';

export default function UserInfoPage() {
    const { id } = useParams()
    const [userInfo, setUserInfo] = useState(null)
    const [isLoading, setIsLoading] = useState(true);

    const fetchUserInfo = async () => {
        try {
            let res = await api.get(`/user-info/${id}`)
            setUserInfo(res.data.data)
        } catch (err) {
            // toast.error(err.response.data.messsage || "Info not Found")
        } finally {
            setIsLoading(false)
        }
    }

    const handleGoBack = () => {
        window.history.back();
    };



    useEffect(() => {
        fetchUserInfo()
    }, [])

    if (isLoading) return <div className='w-full text-center my-7'>Loading...</div>

    if (!userInfo) return (<div className="min-h-screen bg-paper-50 dark:bg-ink-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
            {/* Main Card */}
            <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-2xl overflow-hidden">
                {/* Header with Orange Gradient */}
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-8 text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-white dark:bg-ink-900/20 backdrop-blur-sm rounded-full mb-4">
                        <AlertCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">
                        User Info Not Available
                    </h1>
                </div>

                {/* Content */}
                <div className="p-8 text-center">
                    <p className="text-gray-600 dark:text-ink-300 text-base md:text-lg mb-8 leading-relaxed">
                        The user information you're looking for could not be found or is currently unavailable. Please try again later or contact support if the problem persists.
                    </p>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            onClick={handleGoBack}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Go Back
                        </button>
                    </div>
                </div>

                {/* Footer Decoration */}
                <div className="h-2 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600"></div>
            </div>

            {/* Additional Info */}
            {/* <div className="mt-6 text-center">
                <p className="text-sm text-gray-600 dark:text-ink-300">
                    Need help?{' '}
                    <a
                        href="/support"
                        className="text-orange-600 dark:text-accent-400 hover:text-orange-700 font-semibold hover:underline"
                    >
                        Contact Support
                    </a>
                </p>
            </div> */}
        </div>
    </div>)

    return (
        <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-ink-100 mb-2">
                        Profile Page
                    </h1>
                </div>

                {/* Profile Card */}
                <motion.div
                    layout
                    className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl overflow-hidden"
                >
                    {/* Banner */}
                    <div className="h-32 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 relative">
                        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
                            <div className="relative">
                                <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-100 dark:bg-ink-800 overflow-hidden shadow-lg">
                                    {(userInfo?.img_url) ? (
                                        <img
                                            src={userInfo.img_url}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-400 to-orange-600">
                                            <User className="w-16 h-16 text-white" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="pt-20 px-6 pb-8">
                        {/* Name */}
                        <div className="text-center mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-ink-100 mb-1">
                                {userInfo.name}
                            </h2>
                        </div>

                        {/* Information Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Email */}
                            <motion.div
                                layout
                                className="bg-orange-50 dark:bg-ink-950 rounded-xl p-5 border border-orange-100 dark:border-ink-800"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-orange-100 dark:bg-accent-900/30 rounded-lg">
                                        <Mail className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-600 dark:text-ink-300 mb-1">Email</p>
                                        <p className="text-gray-800 dark:text-ink-100 font-medium break-words">{userInfo.email}</p>

                                    </div>
                                </div>
                            </motion.div>

                            {/* Phone */}
                            <motion.div
                                layout
                                className="bg-orange-50 dark:bg-ink-950 rounded-xl p-5 border border-orange-100 dark:border-ink-800"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-orange-100 dark:bg-accent-900/30 rounded-lg">
                                        <Phone className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-600 dark:text-ink-300 mb-1">Phone</p>

                                        <p className="text-gray-800 dark:text-ink-100 font-medium">{userInfo.phone}</p>

                                    </div>
                                </div>
                            </motion.div>

                            {/* Address */}
                            <motion.div
                                layout
                                className="bg-orange-50 dark:bg-ink-950 rounded-xl p-5 border border-orange-100 dark:border-ink-800 md:col-span-2"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-orange-100 dark:bg-accent-900/30 rounded-lg">
                                        <MapPin className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-600 dark:text-ink-300 mb-1">Address</p>
                                        <p className="text-gray-800 dark:text-ink-100 font-medium wrap-break-word">
                                            {userInfo.address}
                                        </p>
                                        <p className="text-gray-600 dark:text-ink-300 text-sm mt-1">
                                            Pincode: {userInfo.pincode}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}