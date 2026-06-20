import { useState, useEffect, useRef } from "react";
import { Camera } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

import Webcam from "react-webcam";


export default function MarkAttendancePage() {
    const nav = useNavigate();
    const { hs_id } = useParams();
    const [submitting, setSubmitting] = useState(false)
    const [lat, setLat] = useState(0);
    const [long, setLong] = useState(0);
    const [locationStatus, setLocationStatus] = useState("loading"); // loading | ready | error

    const [hsPresent, setHsPresent] = useState("yes"); // NEW FIELD

    const [previewOfficer, setPreviewOfficer] = useState(null);
    const [previewHS, setPreviewHS] = useState(null);

    const officerInput = useRef();
    const hsInput = useRef();
    // const videoRef = useRef(null);
    // ----------------------------------------------------------

    const webcamRef = useRef(null);

    const [cameraFacing, setCameraFacing] = useState("user");
    // user = front camera
    // environment = rear camera

    const [activeCapture, setActiveCapture] = useState(null);
    // "officer" | "hs"

    const captureImage = async (type) => {
        const imageSrc = webcamRef.current.getScreenshot();

        const blob = await fetch(imageSrc).then(res => res.blob());
        const file = new File([blob], "captured.jpg", { type: "image/jpeg" });

        if (type === "officer") {
            officerInput.current.files = createFileList(file);
            setPreviewOfficer(imageSrc);
        } else {
            hsInput.current.files = createFileList(file);
            setPreviewHS(imageSrc);
        }
        setActiveCapture(null)
    };


    // ---------------------------------------------------

    const requestLocation = () => {
        setLocationStatus("loading");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLat(pos.coords.latitude);
                setLong(pos.coords.longitude);
                setLocationStatus("ready");
            },
            () => {
                setLocationStatus("error");
                toast.error("लोकेशन प्राप्त नहीं हो सकी। कृपया लोकेशन की अनुमति दें।");
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    useEffect(() => {
        requestLocation();
    }, []);


    function createFileList(file) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        return dataTransfer.files;
    }



    const compressImage = async (file, quality = 0.6) => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = URL.createObjectURL(file);

            img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 800;

                let scaleSize = MAX_WIDTH / img.width;
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleSize;

                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                canvas.toBlob(
                    (blob) => {
                        resolve(
                            new File([blob], file.name, {
                                type: "image/jpeg",
                                lastModified: Date.now(),
                            })
                        );
                    },
                    "image/jpeg",
                    quality
                );
            };
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true)

        if (locationStatus !== "ready") {
            toast.error("कृपया लोकेशन उपलब्ध होने तक प्रतीक्षा करें या अनुमति दें");
            setSubmitting(false);
            return;
        }

        if (!previewOfficer) {
            toast.error("Officer image is required");
            setSubmitting(false);
            return;
        }

        if (hsPresent === "yes" && !previewHS) {
            toast.error("HS image is required when HS is present");
            setSubmitting(false);
            return;
        }


        const formData = new FormData();

        formData.append("hs_id", hs_id);
        formData.append("name", e.target.name.value);
        formData.append("pno", e.target.pno.value);

        formData.append("hs_present", hsPresent === "yes"); // RADIO FIELD
        formData.append("lat", lat);
        formData.append("long", long);
        formData.append("text", e.target.text.value);

        // Compress Officer Image
        if (officerInput.current.files[0]) {
            const compressed = await compressImage(officerInput.current.files[0]);
            formData.append("officer_img", compressed);
        }

        // Compress HS Image
        if (hsInput.current.files[0]) {
            const compressed = await compressImage(hsInput.current.files[0]);
            formData.append("hs_img", compressed);
        }


        try {

            await api.post("/attendance/mark-attendance", formData);
            nav("/hs/hs-record-list");
        } catch (error) {
            toast.error(error.response?.data?.message || "Server Error");
        } finally {
            setSubmitting(false)
        }
    };

    const videoConstraints = {
        facingMode: cameraFacing,
        width: 1280,
        height: 720,
    };

    return (
        <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl sm:text-5xl font-bold text-gray-900 dark:text-ink-50">
                            Mark <span className="text-orange-500">Attendance</span>
                        </h1>
                    </div>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 dark:bg-accent-900/30 rounded-full">
                        <svg className="w-4 h-4 text-orange-600 dark:text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <p className="text-sm font-semibold text-orange-700 dark:text-accent-300">HS ID: {hs_id}</p>
                    </div>

                    {locationStatus !== "ready" && (
                        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-danger-500/10 px-4 py-2 text-sm font-medium text-danger-600">
                            {locationStatus === "loading" ? "लोकेशन प्राप्त की जा रही है..." : "लोकेशन उपलब्ध नहीं है"}
                            {locationStatus === "error" && (
                                <button type="button" onClick={requestLocation} className="ml-1 underline">
                                    पुनः प्रयास करें
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Main Card */}
                <div className="bg-white dark:bg-ink-900 shadow-2xl rounded-3xl overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

                        {/* Officer Details Section */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                                <h2 className="text-xl font-bold text-gray-800 dark:text-ink-100">Officer Details</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700 dark:text-ink-200 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Officer Name *
                                    </label>
                                    <input
                                        name="name"
                                        type="text"
                                        placeholder="Enter officer name"
                                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-ink-800 rounded-2xl focus:border-orange-500 focus:outline-none transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-700 dark:text-ink-200 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                                        </svg>
                                        PNO *
                                    </label>
                                    <input
                                        name="pno"
                                        type="text"
                                        placeholder="Enter PNO"
                                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-ink-800 rounded-2xl focus:border-orange-500 focus:outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                        {/* HS Present Section */}
                        <div className="space-y-4 pt-4 border-t-2 border-gray-100">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                                <h2 className="text-xl font-bold text-gray-800 dark:text-ink-100">HS Present</h2>
                            </div>

                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="hs_present"
                                        value="yes"
                                        checked={hsPresent === "yes"}
                                        onChange={() => setHsPresent("yes")}
                                        className="accent-orange-500"
                                    />
                                    <span className="font-semibold text-gray-700 dark:text-ink-200">Yes</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="hs_present"
                                        value="no"
                                        checked={hsPresent === "no"}
                                        onChange={() => setHsPresent("no")}
                                        className="accent-orange-500"
                                    />
                                    <span className="font-semibold text-gray-700 dark:text-ink-200">No</span>
                                </label>
                            </div>
                        </div>



                        {/* Camera Section */}
                        <div className="space-y-4 pt-4 border-t-2 border-gray-100">

                            {activeCapture && (
                                <div className="fixed inset-0 bg-black z-150 flex flex-col items-center justify-center">

                                    <Webcam
                                        ref={webcamRef}
                                        screenshotFormat="image/jpeg"
                                        videoConstraints={videoConstraints}
                                        className="rounded-xl max-h-[80vh]"
                                        onUserMediaError={() => {
                                            toast.error("कैमरा एक्सेस नहीं मिला। कृपया कैमरा अनुमति दें और पुनः प्रयास करें।");
                                            setActiveCapture(null);
                                        }}
                                    />

                                    <div className="flex gap-4 mt-6">
                                        <button
                                            type="button"
                                            onClick={() => captureImage(activeCapture)}
                                            className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold"
                                        >
                                            Capture
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCameraFacing(prev =>
                                                    prev === "user" ? "environment" : "user"
                                                )
                                            }
                                            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold"
                                        >
                                            Switch Camera
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setActiveCapture(null)}
                                            className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>


                        {/* Photo Capture Section */}
                        <div className="space-y-4 pt-4 border-t-2 border-gray-100">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                                <h2 className="text-xl font-bold text-gray-800 dark:text-ink-100">Capture Photos</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Officer Photo */}
                                <div className="bg-orange-50 dark:bg-ink-800/40 p-5 rounded-2xl border-2 border-orange-200 dark:border-ink-800 space-y-4 h-fit">
                                    <h3 className="font-bold text-orange-700 dark:text-accent-300 flex items-center gap-2 text-lg">
                                        <Camera size={20} />
                                        Officer Photo
                                    </h3>

                                    {previewOfficer ? (
                                        <div className="relative">
                                            <img
                                                src={previewOfficer}
                                                className="w-full h-30 object-cover rounded-xl shadow-lg border-2 border-orange-300 dark:border-accent-900/40"
                                            />
                                            <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Captured
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full h-30 bg-gray-100 dark:bg-ink-800 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-ink-700">
                                            <div className="text-center text-gray-400 dark:text-ink-500">
                                                <Camera size={48} className="mx-auto mb-2" />
                                                <p className="text-sm">No photo captured</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* <button
                                        type="button"
                                        onClick={() => takePhoto(setPreviewOfficer, officerInput)}
                                        className="bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 rounded-xl w-full font-semibold flex items-center justify-center gap-2 shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <Camera size={18} />
                                        Capture
                                    </button> */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCameraFacing("user");
                                            setActiveCapture("officer");
                                        }}
                                        className="bg-linear-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl w-full font-semibold"
                                    >
                                        Capture
                                    </button>

                                    <input type="file" ref={officerInput} className="hidden" />
                                </div>

                                {/* HS Photo */}
                                <div className="bg-orange-50 dark:bg-ink-800/40 p-5 rounded-2xl border-2 border-orange-200 dark:border-ink-800 space-y-4 h-fit">
                                    <h3 className="font-bold text-orange-700 dark:text-accent-300 flex items-center gap-2 text-lg">
                                        <Camera size={20} />
                                        HS Photo
                                    </h3>

                                    {previewHS ? (
                                        <div className="relative">
                                            <img
                                                src={previewHS}
                                                className="w-full h-30 object-cover rounded-xl shadow-lg border-2 border-orange-300 dark:border-accent-900/40"
                                            />
                                            <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Captured
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full h-30 bg-gray-100 dark:bg-ink-800 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-ink-700">
                                            <div className="text-center text-gray-400 dark:text-ink-500">
                                                <Camera size={48} className="mx-auto mb-2" />
                                                <p className="text-sm">No photo captured</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* <button
                                        type="button"
                                        onClick={() => takePhoto(setPreviewHS, hsInput)}
                                        className="bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-3 rounded-xl w-full font-semibold flex items-center justify-center gap-2 shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        <Camera size={18} />
                                        Capture
                                    </button> */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCameraFacing("environment");
                                            setActiveCapture("hs");
                                        }}
                                        className="bg-linear-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl w-full font-semibold"
                                    >
                                        Capture
                                    </button>

                                    <input type="file" ref={hsInput} className="hidden" />
                                </div>
                            </div>
                        </div>

                        {/* Remarks Section */}
                        <div className="space-y-4 pt-4 border-t-2 border-gray-100">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-1 h-6 bg-orange-500 rounded-full"></div>
                                <h2 className="text-xl font-bold text-gray-800 dark:text-ink-100">Additional Information</h2>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700 dark:text-ink-200 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Remarks
                                </label>
                                <textarea
                                    name="text"
                                    placeholder="Enter any additional remarks or observations..."
                                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-ink-800 rounded-2xl focus:border-orange-500 focus:outline-none transition-all resize-none"
                                    rows="3"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            disabled={submitting}
                            type="submit"
                            className="w-full bg-linear-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 rounded-2xl text-lg font-bold shadow-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 mt-6"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {submitting ? "Submitting ..." : "Submit"}
                        </button>
                    </form>
                </div>

                {/* Helper Text */}
                <p className="text-center text-sm text-gray-500 dark:text-ink-400 mt-6">
                    Make sure all required fields are filled and photos are captured before submitting
                </p>
            </div>
        </div>
    );
}
