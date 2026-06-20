import { useRef, useState } from "react";
import Webcam from "react-webcam";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Upload, UserCheck, Loader2, X, RefreshCw, MapPin, AlertCircle, Scan } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../utils/api";



export default function FaceSearch() {
    const webcamRef = useRef(null);
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [showCameraModal, setShowCameraModal] = useState(false);
    const [facingMode, setFacingMode] = useState("user");
    const [otherResults, setOtherResults] = useState(null);

    const capture = () => {
        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) return;

        fetch(imageSrc)
            .then(res => res.blob())
            .then(blob => {
                const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
                setImageFile(file);
                setPreview(imageSrc);
                setShowCameraModal(false);
                toast.success("Image captured successfully");
            });
    };

    const toggleCamera = () => {
        setFacingMode(prev => prev === "user" ? "environment" : "user");
    };

    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Only image files allowed");
            return;
        }

        setImageFile(file);
        setPreview(URL.createObjectURL(file));
        toast.success("Image uploaded successfully");
    };

    const handleSearch = async () => {
        if (!imageFile) {
            toast.error("Please capture or upload an image");
            return;
        }

        try {
            setLoading(true);
            setResult(null);
            setOtherResults(null);

            const formData = new FormData();
            formData.append("face", imageFile);

            const res = await api.post("/HSFace/search-face", formData);

            if (!res.data.match) {
                toast.error("No match found");
            } else {
                toast.success("Match found");
                setResult(res.data);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Face search failed");
        } finally {
            setLoading(false);
        }
    };

    const clearPreview = () => {
        setImageFile(null);
        setPreview(null);
        setResult(null);
        setOtherResults(null);
    };

    const handleOtherFaceSearch = async () => {
        if (!imageFile) {
            toast.error("Please capture or upload an image");
            return;
        }

        try {
            setLoading(true);
            setResult(null);
            setOtherResults(null);

            const formData = new FormData();
            formData.append("face", imageFile);

            const res = await api.post("/OtherFace/search-face", formData);

            if (!res.data.match || res.data.count === 0) {
                toast.error("No matching related faces found");
            } else {
                toast.success(`${res.data.count} matches found`);
                setOtherResults(res.data.results);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Other face search failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="min-h-screen bg-paper-50 dark:bg-ink-950">
                {/* Animated Background Elements */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
                    <div className="absolute bottom-20 right-10 w-72 h-72 bg-orange-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl mb-6 shadow-2xl shadow-orange-500/30">
                            <Scan className="text-white" size={40} strokeWidth={2.5} />
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent mb-4">
                            Face Recognition System
                        </h1>
                        <p className="text-gray-600 dark:text-ink-300 text-lg md:text-xl max-w-2xl mx-auto">
                            Advanced AI-powered facial identification for secure record matching
                        </p>
                    </motion.div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8 items-start">
                        {/* LEFT – Camera / Upload */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white dark:bg-ink-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-orange-100 dark:border-ink-800"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg">
                                    <Camera className="text-white" size={22} />
                                </div>
                                <h2 className="font-bold text-xl md:text-2xl text-gray-800 dark:text-ink-100">
                                    Capture Image
                                </h2>
                            </div>

                            {!preview ? (
                                <div className="relative">
                                    <div className="bg-orange-50 dark:bg-ink-800/40 rounded-2xl p-12 md:p-16 border-2 border-dashed border-orange-300 dark:border-accent-900/40 text-center hover:border-orange-400 transition-all duration-300">
                                        <div className="relative inline-block mb-6">
                                            <div className="absolute inset-0 bg-orange-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                                            <Camera className="relative text-orange-400" size={64} strokeWidth={1.5} />
                                        </div>
                                        <p className="text-gray-600 dark:text-ink-300 mb-8 text-lg font-medium">Ready to scan</p>

                                        <div className="flex flex-col sm:flex-row gap-4">
                                            <button
                                                onClick={() => setShowCameraModal(true)}
                                                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 px-6 rounded-xl flex items-center justify-center gap-3 font-semibold shadow-lg shadow-orange-500/30 hover:shadow-xl hover:shadow-orange-500/40 transition-all duration-200 transform hover:scale-105 active:scale-95"
                                            >
                                                <Camera size={22} strokeWidth={2.5} />
                                                Open Camera
                                            </button>

                                            <label className="flex-1 border-2 border-orange-500 bg-white dark:bg-ink-900 hover:bg-orange-50 text-orange-600 dark:text-accent-400 py-4 px-6 rounded-xl flex items-center justify-center gap-3 cursor-pointer font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-sm hover:shadow-md">
                                                <Upload size={22} strokeWidth={2.5} />
                                                Upload Image
                                                <input type="file" hidden onChange={handleUpload} accept="image/*" />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    <div className="relative group overflow-hidden rounded-2xl">
                                        <img
                                            src={preview}
                                            alt="preview"
                                            className="w-full rounded-2xl border-2 border-orange-200 dark:border-ink-800 shadow-xl"
                                        />
                                        <button
                                            onClick={clearPreview}
                                            className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 transform hover:scale-110 active:scale-95"
                                        >
                                            <X size={20} strokeWidth={2.5} />
                                        </button>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setShowCameraModal(true)}
                                            className="border-2 border-orange-500 bg-white dark:bg-ink-900 hover:bg-orange-50 text-orange-600 dark:text-accent-400 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all transform hover:scale-105 active:scale-95"
                                        >
                                            <Camera size={18} />
                                            Recapture
                                        </button>

                                        <label className="border-2 border-orange-500 bg-white dark:bg-ink-900 hover:bg-orange-50 text-orange-600 dark:text-accent-400 py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-semibold transition-all transform hover:scale-105 active:scale-95">
                                            <Upload size={18} />
                                            Reupload
                                            <input type="file" hidden onChange={handleUpload} accept="image/*" />
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <button
                                            onClick={handleSearch}
                                            disabled={loading}
                                            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-bold shadow-lg shadow-orange-500/30 hover:shadow-xl transition-all transform hover:scale-105 active:scale-95 disabled:transform-none disabled:cursor-not-allowed"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="animate-spin" size={20} />
                                                    Searching...
                                                </>
                                            ) : (
                                                <>
                                                    <UserCheck size={20} strokeWidth={2.5} />
                                                    HS Search
                                                </>
                                            )}
                                        </button>

                                        <button
                                            onClick={handleOtherFaceSearch}
                                            disabled={loading}
                                            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-xl flex items-center justify-center gap-2 font-bold shadow-lg shadow-blue-500/30 hover:shadow-xl transition-all transform hover:scale-105 active:scale-95 disabled:transform-none disabled:cursor-not-allowed"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="animate-spin" size={20} />
                                                    Searching...
                                                </>
                                            ) : (
                                                <>
                                                    <UserCheck size={20} strokeWidth={2.5} />
                                                    Other Search
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>

                        {/* RIGHT – Result */}
                        <AnimatePresence mode="wait">
                            {result ? (
                                <motion.div
                                    key="result"
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -30 }}
                                    className="bg-white dark:bg-ink-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-green-100"
                                >
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2.5 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                                            <UserCheck className="text-white" size={22} />
                                        </div>
                                        <h2 className="font-bold text-xl md:text-2xl text-green-600">
                                            Match Found
                                        </h2>
                                    </div>

                                    <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl p-6 border-2 border-green-200 mb-6 shadow-lg">
                                        <div className="flex flex-col sm:flex-row gap-6">
                                            <div className="relative">
                                                <img
                                                    src={result.hs_img}
                                                    alt="hs"
                                                    className="w-full sm:w-36 sm:h-36 object-cover rounded-2xl border-4 border-green-300 shadow-xl"
                                                />
                                                <div className="absolute -top-2 -right-2 bg-green-500 text-white p-2 rounded-full shadow-lg">
                                                    <UserCheck size={16} />
                                                </div>
                                            </div>

                                            <div className="flex-1 space-y-4">
                                                <h3 className="font-bold text-2xl md:text-3xl text-gray-800 dark:text-ink-100">
                                                    {result.hs.name}
                                                </h3>

                                                <div className="flex items-start gap-3 text-gray-600 dark:text-ink-300 bg-white dark:bg-ink-900 rounded-xl p-3 shadow-sm border border-green-100">
                                                    <MapPin size={20} className="mt-0.5 flex-shrink-0 text-green-600" />
                                                    <span className="text-sm font-medium">
                                                        {result.hs.address?.district}, {result.hs.address?.state}
                                                    </span>
                                                </div>

                                                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-green-500/30">
                                                    <div className="w-2 h-2 bg-white dark:bg-ink-900 rounded-full animate-pulse"></div>
                                                    Confidence: {(result.score * 100).toFixed(2)}%
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {result.hs.criminal?.length > 0 && (
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-2 text-red-600 font-bold text-lg">
                                                <AlertCircle size={22} />
                                                Criminal Records ({result.hs.criminal.length})
                                            </div>

                                            <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                                                {result.hs.criminal.map((c, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: i * 0.1 }}
                                                        className="border-l-4 border-red-500 bg-gradient-to-r from-red-50 to-white rounded-xl p-5 hover:shadow-xl transition-all duration-200 transform"
                                                    >
                                                        <div className="flex flex-col gap-3">
                                                            <div className="flex flex-wrap items-center gap-3 text-sm">
                                                                <span className="font-bold text-gray-700 dark:text-ink-200">Case:</span>
                                                                <span className="text-gray-900 dark:text-ink-50 font-semibold">{c.case_no}</span>
                                                                <span className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1.5 rounded-lg font-bold shadow-md">
                                                                    {c.dhara}
                                                                </span>
                                                            </div>

                                                            {c?.remark && (
                                                                <div className="text-sm text-gray-700 dark:text-ink-200 bg-white dark:bg-ink-900 rounded-xl p-3 border-2 border-red-200 shadow-sm">
                                                                    <span className="font-bold text-red-600">Remark: </span>
                                                                    <span>{c.remark}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="placeholder"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="bg-white dark:bg-ink-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-orange-100 dark:border-ink-800 flex items-center justify-center min-h-[400px]"
                                >
                                    <div className="text-center text-gray-400 dark:text-ink-500">
                                        <div className="relative inline-block mb-6">
                                            <div className="absolute inset-0 bg-orange-500 rounded-full blur-2xl opacity-10 animate-pulse"></div>
                                            <UserCheck size={80} className="relative opacity-30" strokeWidth={1.5} />
                                        </div>
                                        <p className="text-xl font-bold mb-2">Awaiting Results</p>
                                        <p className="text-sm">Upload or capture an image to begin identification</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Other Results */}
                    {otherResults && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white dark:bg-ink-900/80 z-250 backdrop-blur-xl rounded-3xl shadow-2xl p-6 md:p-8 border border-blue-100"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                                    <UserCheck className="text-white" size={22} />
                                </div>
                                <h2 className="font-bold text-xl md:text-2xl text-blue-600">
                                    Related Matches ({otherResults.length})
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6  overflow-y-auto pr-2 ">
                                {otherResults.map((item, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="border-2 border-blue-200 rounded-2xl p-5 hover:shadow-2xl transition-all duration-200 bg-gradient-to-br from-blue-50 to-white transform hover:scale-105"
                                    >
                                        <div className="relative mb-4">
                                            <img
                                                src={item.image_url}
                                                alt="match"
                                                className="w-full h-48 object-cover rounded-xl border-2 border-blue-300 shadow-lg"
                                            />
                                            <div className="absolute top-2 right-2 bg-blue-500 text-white px-3 py-1 rounded-lg text-xs font-bold shadow-lg">
                                                {item.type}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <p className="font-bold text-lg text-gray-800 dark:text-ink-100 truncate">
                                                {item.hs_name}
                                            </p>

                                            <p className="text-sm text-gray-600 dark:text-ink-300 font-medium">
                                                HS No: <span className="text-gray-900 dark:text-ink-50">{item.hs_no}</span>
                                            </p>

                                            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md w-full justify-center">
                                                {(item.score * 100).toFixed(2)}% Match
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Camera Modal */}
                <AnimatePresence>
                    {showCameraModal && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-250 p-4"
                            onClick={() => setShowCameraModal(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="relative bg-white dark:bg-ink-900 rounded-3xl max-h-[90vh] shadow-2xl max-w-3xl w-full overflow-hidden flex flex-col"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-5 flex items-center justify-between shrink-0">
                                    <h3 className="text-white font-bold text-xl flex items-center gap-3">
                                        <Camera size={24} strokeWidth={2.5} />
                                        Camera
                                    </h3>
                                    <button
                                        onClick={() => setShowCameraModal(false)}
                                        className="text-white hover:bg-white/20 p-2 rounded-xl transition-all transform hover:scale-110 active:scale-95"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="relative bg-black flex items-center justify-center max-h-[60vh] overflow-hidden">
                                    <Webcam
                                        ref={webcamRef}
                                        screenshotFormat="image/jpeg"
                                        videoConstraints={{ facingMode }}
                                        className="w-full h-full max-h-[60vh] object-contain"
                                    />
                                </div>

                                <div className="p-5 bg-orange-50 dark:bg-ink-800/60 flex flex-col sm:flex-row gap-4 shrink-0">
                                    <button
                                        onClick={toggleCamera}
                                        className="flex-1 bg-white dark:bg-ink-900 hover:bg-gray-50 border-2 border-orange-300 dark:border-accent-900/40 text-orange-600 dark:text-accent-400 py-4 px-6 rounded-xl flex items-center justify-center gap-3 font-bold transition-all transform hover:scale-105 active:scale-95 shadow-md"
                                    >
                                        <RefreshCw size={20} />
                                        Switch
                                    </button>

                                    <button
                                        onClick={capture}
                                        className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 px-6 rounded-xl flex items-center justify-center gap-3 font-bold shadow-lg shadow-orange-500/40 transition-all transform hover:scale-105 active:scale-95"
                                    >
                                        <Camera size={20} strokeWidth={2.5} />
                                        Capture
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <style jsx>{`
                    .custom-scrollbar::-webkit-scrollbar {
                        width: 8px;
                    }
                    .custom-scrollbar::-webkit-scrollbar-track {
                        background: #f1f1f1;
                        border-radius: 10px;
                    }
                    .custom-scrollbar::-webkit-scrollbar-thumb {
                        background: linear-gradient(to bottom, #fb923c, #f97316);
                        border-radius: 10px;
                    }
                    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                        background: linear-gradient(to bottom, #f97316, #ea580c);
                    }
                `}</style>
            </div>
        </>
    );
}