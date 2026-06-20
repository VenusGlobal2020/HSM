import React, { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import { api } from "../../utils/api";
import { Search, MapPin, Building2, User, Hash, ChevronDown } from "lucide-react";

export default function HsForm() {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submiting, setSubmiting] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [documentFile, setDocumentFile] = useState(null);
    const dropdownRef = useRef(null);

    const [criminals, setCriminals] = useState([
        { case_no: "", dhara: "", remark: "" }
    ]);

    const addCriminal = () => {
        setCriminals([...criminals, { case_no: "", dhara: "", remark: "" }]);
    };

    const removeCriminal = (index) => {
        if (criminals.length === 1) return; // minimum 1 mandatory
        const updated = criminals.filter((_, i) => i !== index);
        setCriminals(updated);
    };

    const handleCriminalChange = (index, field, value) => {
        const updated = [...criminals];
        updated[index][field] = value;
        setCriminals(updated);
    };

    const [faceFile, setFaceFile] = useState(null);
    const [facePreview, setFacePreview] = useState(null);

    useEffect(() => {
        if (!faceFile) {
            setFacePreview(null);
            return;
        }
        const url = URL.createObjectURL(faceFile);
        setFacePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [faceFile]);

    const handleFaceChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
        const maxSize = 5 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG / PNG images allowed for face");
            e.target.value = "";
            return;
        }

        if (file.size > maxSize) {
            toast.error("Face image must be under 5MB");
            e.target.value = "";
            return;
        }

        setFaceFile(file);
    };




    const [formData, setFormData] = useState({
        hs_no: "",
        name: "",
        admin_id: "",
        address: {
            address: "",
            district: "",
            state: "",
            lat_long: "",
        }
    });

    // ================================
    // FETCH ADMINS OF THIS BASE_ADMIN
    // ================================
    const fetchAdmins = async (search = "") => {
        try {
            setLoading(true);
            const res = await api.get(`/base-admin/get-all-users?limit=9999&search=${search}`);
            setAdmins(res.data.users);
            setLoading(false);
        } catch (error) {
            toast.error("Failed to load chowki list");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ================================
    // HANDLE INPUT CHANGE
    // ================================
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.includes("address.")) {
            const field = name.split(".")[1];
            setFormData({
                ...formData,
                address: {
                    ...formData.address,
                    [field]: value
                }
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };


    const handleFileChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only Images or PDF files are allowed");
            e.target.value = "";
            return;
        }

        if (file.size > maxSize) {
            toast.error("File size must be less than 5MB");
            e.target.value = "";
            return;
        }

        setDocumentFile(file);
    };


    // ================================
    // HANDLE DROPDOWN SEARCH
    // ================================
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        fetchAdmins(value);
    };

    // ================================
    // SELECT ADMIN
    // ================================
    const selectAdmin = (admin) => {
        setFormData({ ...formData, admin_id: admin._id });
        setSearchQuery(admin.username);
        setDropdownOpen(false);
    };

    // ================================
    // SUBMIT HS FORM
    // ================================
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!documentFile) {
            toast.error("HS Document upload is mandatory");
            return;
        }
        if (!faceFile) {
            toast.error("HS Photo upload is mandatory");
            return;
        }
        setSubmiting(true)



        try {
            const formPayload = new FormData();

            formPayload.append("hs_no", formData.hs_no);
            formPayload.append("name", formData.name);
            formPayload.append("admin_id", formData.admin_id);
            formPayload.append("address", JSON.stringify(formData.address));
            formPayload.append("criminal", JSON.stringify(criminals));
            formPayload.append("document", documentFile);
            formPayload.append("face", faceFile);

            await api.post("/hs/create", formPayload);
            toast.success("HS Created Successfully!");

            // Reset form
            setFormData({
                hs_no: "",
                name: "",
                admin_id: "",
                address: {
                    address: "",
                    district: "",
                    state: "",
                    lat_long: "",
                }
            });
            setCriminals([
                { case_no: "", dhara: "", remark: "" }
            ])
            setSearchQuery("");
            setDocumentFile(null);
            setFaceFile(null);

        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create HS");
        } finally {
            setSubmiting(false)
        }
    };

    return (
        <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full mb-4 shadow-lg">
                        <Building2 className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-ink-100 mb-2">Add HS</h1>
                    {/* <p className="text-gray-600 dark:text-ink-300">Fill in the details to register a new Health Station</p> */}
                </div>

                {/* Form Container */}
                <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl border border-orange-100 dark:border-ink-800 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6">
                        <h2 className="text-xl font-semibold text-white">HS Form</h2>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                        {/* Grid Layout for Form Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* HS Number */}
                            <div className="space-y-2">
                                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-ink-200">
                                    <Hash className="w-4 h-4 mr-2 text-orange-500" />
                                    HS Number
                                </label>
                                <input
                                    type="text"
                                    name="hs_no"
                                    value={formData.hs_no}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                    placeholder="Enter HS number"
                                    required
                                />
                            </div>

                            {/* HS Name */}
                            <div className="space-y-2">
                                <label className="flex items-center text-sm font-medium text-gray-700 dark:text-ink-200">
                                    <Building2 className="w-4 h-4 mr-2 text-orange-500" />
                                    HS Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                    placeholder="Enter HS name"
                                    required
                                />
                            </div>
                        </div>

                        {/* Chowki Selection (Searchable Dropdown) */}
                        <div className="space-y-2" ref={dropdownRef}>
                            <label className="flex items-center text-sm font-medium text-gray-700 dark:text-ink-200">
                                <User className="w-4 h-4 mr-2 text-orange-500" />
                                Select Chowki
                            </label>
                            <div className="relative">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={handleSearchChange}
                                        onFocus={() => setDropdownOpen(true)}
                                        className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                        placeholder="Search for chowki..."
                                        required={!formData.admin_id}
                                    />
                                    <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-ink-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                                </div>

                                {/* Dropdown Menu */}
                                {dropdownOpen && (
                                    <div className="absolute z-10 w-full mt-2 bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-800 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {loading ? (
                                            <div className="p-4 text-center text-gray-500 dark:text-ink-400">Loading...</div>
                                        ) : admins.length > 0 ? (
                                            admins.map((admin) => (
                                                <div
                                                    key={admin._id}
                                                    onClick={() => selectAdmin(admin)}
                                                    className={`px-4 py-3 hover:bg-orange-50 cursor-pointer transition-colors ${formData.admin_id === admin._id ? 'bg-orange-100 dark:bg-accent-900/30' : ''
                                                        }`}
                                                >
                                                    <div className="font-medium text-gray-800 dark:text-ink-100">{admin.username}</div>
                                                    {admin.address && (
                                                        <div className="text-sm text-gray-500 dark:text-ink-400">{admin.address}</div>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 text-center text-gray-500 dark:text-ink-400">No chowki found</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Face Image Upload  */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                Upload HS Face Photo <span className="text-red-500">*</span>
                            </label>

                            <div className="flex items-center justify-center w-full my-2">
                                <label className="w-full flex flex-col items-center px-4 py-6 border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition">
                                    {faceFile ? (
                                        <img
                                            src={facePreview}
                                            alt="Selected face"
                                            className="w-24 h-24 object-cover rounded-lg border border-orange-200 dark:border-ink-700 mb-2"
                                        />
                                    ) : null}
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFaceChange}
                                    />
                                    <p className="text-sm text-gray-600 dark:text-ink-300">
                                        {faceFile ? faceFile.name : "Click to upload one clear face photo"}
                                    </p>
                                    <p className="text-xs text-gray-400 dark:text-ink-500 mt-1">
                                        One photo with exactly one face, JPG / PNG (Max 5MB)
                                    </p>
                                </label>
                            </div>
                        </div>


                        {/* Document Upload */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                Upload Document (Image / PDF, max 5MB) <span className="text-red-500">*</span>
                            </label>

                            <div className="flex items-center justify-center w-full my-2">
                                <label className="w-full flex flex-col items-center px-4 py-6 border-2 border-dashed rounded-lg cursor-pointer hover:border-orange-500 transition">
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*,.pdf"
                                        onChange={handleFileChange}
                                    />
                                    <p className="text-sm text-gray-600 dark:text-ink-300">
                                        {documentFile ? documentFile.name : "Click to upload or drag & drop"}
                                    </p>
                                    <p className="text-xs text-gray-400 dark:text-ink-500 mt-1">Image or PDF (Max 5MB)</p>
                                </label>
                            </div>
                        </div>

                        {/* Address Section */}
                        <div className="border-t border-gray-200 dark:border-ink-800 pt-6">
                            <h3 className="flex items-center text-lg font-semibold text-gray-800 dark:text-ink-100 mb-4">
                                <MapPin className="w-5 h-5 mr-2 text-orange-500" />
                                Address Details
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Village / Thana */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                        Address
                                    </label>
                                    <input
                                        type="text"
                                        name="address.address"
                                        value={formData.address.address}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                        placeholder="Enter village or thana"
                                    />
                                </div>

                                {/* District */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                        District
                                    </label>
                                    <input
                                        type="text"
                                        name="address.district"
                                        value={formData.address.district}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                        placeholder="Enter district"
                                    />
                                </div>

                                {/* State */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        name="address.state"
                                        value={formData.address.state}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                        placeholder="Enter state"
                                    />
                                </div>

                                {/* Lat/Long */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                        Coordinates (Lat/Long)
                                    </label>
                                    <input
                                        type="text"
                                        name="address.lat_long"
                                        value={formData.address.lat_long}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 dark:border-ink-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all outline-none"
                                        placeholder="e.g., 28.7041, 77.1025"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Criminal Details Section */}
                        <div className="border-t border-gray-200 dark:border-ink-800 pt-6">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-ink-100 mb-4">
                                आपराधिक विवरण
                            </h3>

                            {criminals.map((item, index) => (
                                <div
                                    key={index}
                                    className="relative mb-4 p-4 border rounded-lg bg-orange-50 dark:bg-ink-950"
                                >
                                    {/* Remove Button */}
                                    {criminals.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeCriminal(index)}
                                            className="absolute top-1 right-2 text-red-600 font-bold text-2xl"
                                        >
                                            −
                                        </button>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {/* केस नंबर */}
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                                केस नंबर <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={item.case_no}
                                                onChange={(e) =>
                                                    handleCriminalChange(index, "case_no", e.target.value)
                                                }
                                                className="w-full px-3 py-2 border rounded-lg"
                                                placeholder="केस नंबर दर्ज करें"
                                                required
                                            />
                                        </div>

                                        {/* धारा */}
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                                धारा <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={item.dhara}
                                                onChange={(e) =>
                                                    handleCriminalChange(index, "dhara", e.target.value)
                                                }
                                                className="w-full px-3 py-2 border rounded-lg"
                                                placeholder="धारा दर्ज करें"
                                                required
                                            />
                                        </div>

                                        {/* रिमार्क */}
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 dark:text-ink-200">
                                                रिमार्क
                                            </label>
                                            <input
                                                type="text"
                                                value={item.remark}
                                                onChange={(e) =>
                                                    handleCriminalChange(index, "remark", e.target.value)
                                                }
                                                className="w-full px-3 py-2 border rounded-lg"
                                                placeholder="कोई टिप्पणी"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Add Button */}
                            <button
                                type="button"
                                onClick={addCriminal}
                                className="mt-2 px-4 py-2 bg-orange-500 text-white rounded-lg"
                            >
                                + नया केस जोड़ें
                            </button>
                        </div>


                        {/* Submit Button */}
                        <div className="pt-6">
                            <button
                                disabled={submiting}
                                type="submit"
                                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-orange-600 hover:to-orange-700 transform hover:scale-[1.02] transition-all shadow-lg hover:shadow-xl"
                            >
                                {submiting ? "Submitting..." : "Submit"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}