import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Loader2, Save, X, User, Zap, MapPin, DollarSign, Clock, Users, Car, Gavel, FileText, Plus, ChevronDown, ChevronUp, Trash2, Camera, AlertTriangle,
    Edit, BadgeCheck, Briefcase
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api'; // Assuming your API utility
import { DocumentsViewer } from '../../components/DocumentsViewer';
import DocumentUpload from '../../components/DocumentUpload';

// --- Utility Components ---

// Input Field Component
const FormInput = ({ label, name, value, onChange, type = 'text', placeholder = '', isTextArea = false, required = false, disabled = false }) => (
    <div className="flex flex-col space-y-1">
        <label className="text-sm font-semibold text-gray-700 dark:text-ink-200">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {isTextArea ? (
            <textarea
                id={name}
                name={name}
                value={value || ''}
                onChange={onChange}
                placeholder={placeholder}
                rows={3}
                required={required}
                disabled={disabled}
                className="w-full p-3 border border-orange-300 dark:border-accent-900/40 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition duration-150 shadow-sm disabled:bg-gray-100 disabled:text-gray-500"
            />
        ) : (
            <input
                id={name}
                name={name}
                type={type}
                value={value || ''}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                className="w-full p-3 border border-orange-300 dark:border-accent-900/40 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition duration-150 shadow-sm disabled:bg-gray-100 disabled:text-gray-500"
            />
        )}
    </div>
);

// Section Title Component
const SectionTitle = ({ title, Icon }) => (
    <h2 className="text-2xl font-bold text-orange-700 dark:text-accent-300 mb-6 flex items-center gap-3 border-b-2 border-orange-300 dark:border-accent-900/40 pb-2 mt-8">
        <Icon className="w-6 h-6 text-orange-500" /> {title}
    </h2>
);

// Array Item Wrapper for collapsible forms
const ArrayItemWrapper = ({ title, children, index, onRemove, documents }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="p-5 border border-orange-200 dark:border-ink-800 bg-white dark:bg-ink-900 rounded-xl shadow-md space-y-4"
        >
            <div
                className="flex justify-between items-center cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h4 className="text-lg font-bold text-orange-600 dark:text-accent-400 flex items-center">
                    {title} #{index + 1}
                </h4>
                <div className='flex items-center gap-2'>
                    {onRemove && (
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onRemove(index); }}
                            className="p-2 text-red-500 hover:text-red-700 transition duration-150 rounded-full hover:bg-red-100"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                    <button type="button" className="p-2 text-gray-500 dark:text-ink-400 hover:text-gray-700 transition duration-150 rounded-full hover:bg-gray-100">
                        {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                </div>
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden pt-3 border-t border-orange-100 dark:border-ink-800"
                    >
                        {children}
                        <DocumentsViewer documents={documents} />
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// Array Field Utility Component
const ArrayFormSection = ({ title, Icon, data, setState, fieldMap, initialItemState, imageState, setImageState }) => {

    const handleItemChange = useCallback((index, e) => {
        const { name, value } = e.target;
        setState(prevData => {
            const newData = [...prevData];
            newData[index] = { ...newData[index], [name]: value };
            return newData;
        });
    }, [setState]);

    const handleImageChange = (index, file) => {
        setImageState(prev => ({
            ...prev,
            [index]: file
        }));
    };

    const addItem = useCallback(() => {
        setState(prevData => [...prevData, { ...initialItemState }]);
    }, [setState, initialItemState]);

    const removeItem = useCallback((index) => {
        if (window.confirm('क्या आप सच में इस प्रविष्टि को हटाना चाहते हैं?')) {
            setState(prevData => prevData.filter((_, i) => i !== index));
            toast.success('प्रविष्टि हटाई गई।');
        }
    }, [setState]);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <SectionTitle title={title} Icon={Icon} />
            <div className="space-y-4">
                <AnimatePresence>
                    {data.map((item, index) => (
                        <ArrayItemWrapper
                            key={index}
                            title={title.split(' ')[0]}
                            index={index}
                            onRemove={removeItem}
                            documents={item.documents_url}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-3">
                                {fieldMap.map((field) => (
                                    <FormInput
                                        key={field.key}
                                        label={field.label}
                                        name={field.key}
                                        value={item[field.key]}
                                        onChange={(e) => handleItemChange(index, e)}
                                        isTextArea={field.isTextArea}
                                    />
                                ))}
                            </div>
                            {/* IMAGE UPLOAD */}
                            {imageState && <RowImageUpload
                                file={imageState?.[index]}
                                onChange={(file) => handleImageChange(index, file)}
                            />}
                            <DocumentUpload
                                files={item.newDocuments || []}
                                setFiles={(files) => {
                                    setState(prev => {
                                        const updated = [...prev];
                                        updated[index] = {
                                            ...updated[index],
                                            newDocuments: files
                                        };
                                        return updated;
                                    });
                                }}
                            />
                        </ArrayItemWrapper>
                    ))}


                </AnimatePresence>
                <motion.button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition duration-150 shadow-md"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <Plus className="w-5 h-5" /> नया {title.split(' ')[0]} जोड़ें
                </motion.button>
            </div>
        </motion.div>
    );
};


// --- NEW: Camera Capture Component ---
// --- NEW: Camera Capture Component (FIXED) ---
const CameraCaptureInput = ({ label, required, onCapture, previewFile }) => {
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [error, setError] = useState(null); // Added for better error display
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    // Function to stop the stream and close the modal
    const closeCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null; // Clear the reference
        }
        setIsCameraOpen(false);
        setError(null);
    }, []); // closeCamera is stable thanks to useCallback

    // 🔑 FIX: Use useEffect to acquire the stream only when the modal is open
    useEffect(() => {
        if (!isCameraOpen) return; // Only run when the camera should be open

        const setupCamera = async () => {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setError("कैमरा सपोर्ट उपलब्ध नहीं है।");
                return;
            }

            try {
                // 1. Acquire the stream (asynchronously)
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "user" }
                });

                streamRef.current = stream; // Save stream for cleanup

                // 2. Assign stream to video element (guaranteed to be mounted here)
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    videoRef.current.play();
                }

            } catch (err) {
                console.error("Camera access error:", err);
                setError("कैमरा एक्सेस की अनुमति नहीं मिली या कोई डिवाइस नहीं मिला।");
                toast.error("कैमरा एक्सेस की अनुमति नहीं मिली।");
                setIsCameraOpen(false); // Close modal on failure
            }
        };

        setupCamera();

        // Cleanup: Stop the stream when the component unmounts or isCameraOpen becomes false
        return () => closeCamera();

    }, [isCameraOpen, closeCamera]); // Rerun when isCameraOpen changes

    // openCamera is now simple, it only triggers the state change
    const openCamera = () => {
        setIsCameraOpen(true);
    };

    // Existing capturePhoto logic remains the same
    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video || !canvas) return;

        // ... (Canvas/Blob logic) ...
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
            if (blob) {
                const capturedFile = new File([blob], `live_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
                onCapture(capturedFile);
                toast.success("फोटो सफलतापूर्वक कैप्चर किया गया!");
                closeCamera();
            } else {
                toast.error("फोटो कैप्चर करने में विफल रहा।");
            }
        }, 'image/jpeg', 0.9);
    };

    // Create a temporary URL for previewing the captured image
    const imagePreviewUrl = previewFile ? URL.createObjectURL(previewFile) : null;

    return (
        <div className="flex flex-col items-center justify-center space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-ink-200 block w-full text-center">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <div className="relative w-28 h-28 border-4 border-dashed border-red-400 rounded-full overflow-hidden flex items-center justify-center bg-gray-100 dark:bg-ink-800 shadow-inner">
                {imagePreviewUrl ? (
                    <img src={imagePreviewUrl} alt="Live Preview" className="w-full h-full object-cover" />
                ) : (
                    <Camera className="w-8 h-8 text-red-500" />
                )}
            </div>

            <motion.button
                type="button"
                onClick={openCamera}
                className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-150 shadow-md text-sm"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                <Camera className="w-4 h-4" /> {imagePreviewUrl ? 'फोटो दोबारा लें' : 'कैमरा खोलें'}
            </motion.button>
            <p className="text-xs text-gray-500 dark:text-ink-400">{previewFile ? 'फोटो कैप्चर किया गया' : 'कोई फोटो कैप्चर नहीं हुआ'}</p>

            {/* Camera Modal/Overlay */}
            {isCameraOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-75 z-150 flex flex-col items-center justify-center p-4">
                    <div className="bg-white dark:bg-ink-900 rounded-lg p-6 max-w-lg w-full">
                        <h3 className="text-xl font-bold mb-4 text-center text-red-700">लाइव फोटो कैप्चर करें</h3>

                        {/* Display Error Message if any */}
                        {error && (
                            <div className="p-3 mb-4 bg-red-100 text-red-700 border border-red-400 rounded">
                                {error}
                            </div>
                        )}

                        <div className="relative w-full aspect-video rounded-lg overflow-hidden border-4 border-red-500">
                            {/* CRITICAL: Ensure autoplay and playsInline are here */}
                            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline></video>
                        </div>
                        <canvas ref={canvasRef} className="hidden"></canvas>
                        <div className="flex justify-center gap-4 mt-6">
                            <motion.button
                                type="button"
                                onClick={capturePhoto}
                                disabled={!!error} // Disable capture if there's an error
                                className={`flex items-center gap-2 px-6 py-3 font-bold rounded-full ${error ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                                whileHover={!error ? { scale: 1.05 } : {}}
                                whileTap={!error ? { scale: 0.95 } : {}}
                            >
                                <Zap className="w-5 h-5" /> फोटो कैप्चर करें
                            </motion.button>
                            <motion.button
                                type="button"
                                onClick={closeCamera}
                                className="flex items-center gap-2 px-6 py-3 bg-gray-500 text-white font-bold rounded-full hover:bg-gray-600"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <X className="w-5 h-5" /> रद्द करें
                            </motion.button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Initial Empty States (matching schema) ---
const initialAddressState = { village_area_thana: '', district: '', state: '', lat_long: '' };
const initialOtherDocumentsState = {
    emailId: '', twitterId: '', creditDebitCard: '', rationCard: '', adharCard: '', passportNo: '',
    accountNumber: '', dlNumber: '', panNumber: '', voterCard: '', facebookId: '', armLicence: '', instagramId: '', otherId: '',
};
const initialEconomicStatusState = { incomeSourceDetail: '', currentStatusDetail: '' };
const initialLast10YearsActivityState = { residencePlace: '', workDone: '', companyOrPersonName: '', workplaceAddress: '', latLong: '' };
const initialRelativesState = { relation: '', name: '', fatherOrHusbandName_Mobile: '', address: '', latLong: '', newDocuments: [] };
const initialVehicleDetailState = { vehicleType: '', registrationNumber: '', companyName: '', color: '', other: '', newDocuments: [] };
const initialJailPunishmentState = { punishmentType: '', caseNumber: '', thanaDistrict: '', crimeDetail: '', crimeSection: '', punishmentDuration: '', newDocuments: [] };
const initialCoAccusedState = { caseNumber: '', thanaDistrict: '', coAccusedName_Mobile: '', fatherName_Mobile: '', address: '', latLong: '', newDocuments: [] };
const initialGuarantorState = { caseNumber: '', thanaDistrict: '', guarantorName_Mobile: '', fatherName_Mobile: '', address: '', newDocuments: [] };
const initialAdvocateState = { caseNumber: '', thanaDistrict: '', advocateName_Mobile: '', fatherName_Mobile: '', address: '', newDocuments: [] };
const initialCriminalHistoryState = { caseNumber: '', thana: '', district: '', section: '', crimeType: '', newDocuments: [] };

const initialEditedByState = {
    editorName: '',
    editorPno: '',
    editorPhone: '',
    liveImage: null, // Will hold the File object captured from the camera
};

// --- Field Maps for Dossier Data (Hindi Labels) for Form Inputs ---
const FORM_FIELD_MAPS = {
    last10YearsActivities: [
        { key: 'residencePlace', label: 'निवास स्थान' }, { key: 'workDone', label: 'किया गया कार्य' },
        { key: 'companyOrPersonName', label: 'कंपनी/व्यक्ति का नाम' }, { key: 'workplaceAddress', label: 'कार्यस्थल का पता' },
        { key: 'latLong', label: 'अक्षांश/देशांतर' },
    ],
    relatives: [
        { key: 'relation', label: 'संबंध' }, { key: 'name', label: 'नाम' },
        { key: 'fatherOrHusbandName_Mobile', label: 'पिता/पति का नाम और मोबाइल' }, { key: 'address', label: 'पता' },
        { key: 'latLong', label: 'अक्षांश/देशांतर' },
    ],
    vehicleDetails: [
        { key: 'vehicleType', label: 'वाहन का प्रकार' }, { key: 'registrationNumber', label: 'पंजीकरण संख्या' },
        { key: 'companyName', label: 'कंपनी का नाम' }, { key: 'color', label: 'रंग' }, { key: 'other', label: 'अन्य विवरण' },
    ],
    jailPunishments: [
        { key: 'punishmentType', label: 'सजा का प्रकार' }, { key: 'caseNumber', label: 'मामला संख्या' },
        { key: 'thanaDistrict', label: 'थाना और जिला' }, { key: 'crimeDetail', label: 'अपराध का विवरण', isTextArea: true },
        { key: 'crimeSection', label: 'अपराध धारा' }, { key: 'punishmentDuration', label: 'सजा की अवधि' },
    ],
    coAccusedDetails: [
        { key: 'caseNumber', label: 'मामला संख्या' }, { key: 'thanaDistrict', label: 'थाना और जिला' },
        { key: 'coAccusedName_Mobile', label: 'सह-अभियुक्त का नाम और मोबाइल' }, { key: 'fatherName_Mobile', label: 'पिता का नाम और मोबाइल' },
        { key: 'address', label: 'पता' }, { key: 'latLong', label: 'अक्षांश/देशांतर' },
    ],
    guarantors: [
        { key: 'caseNumber', label: 'मामला संख्या' }, { key: 'thanaDistrict', label: 'थाना और जिला' },
        { key: 'guarantorName_Mobile', label: 'जमानतदार का नाम और मोबाइल' }, { key: 'fatherName_Mobile', label: 'पिता का नाम और मोबाइल' },
        { key: 'address', label: 'पता' },
    ],
    advocates: [
        { key: 'caseNumber', label: 'मामला संख्या' }, { key: 'thanaDistrict', label: 'थाना और जिला' },
        { key: 'advocateName_Mobile', label: 'अधिवक्ता का नाम और मोबाइल' }, { key: 'fatherName_Mobile', label: 'पिता का नाम और मोबाइल' },
        { key: 'address', label: 'पता' },
    ],
    criminalHistory: [
        { key: 'caseNumber', label: 'मामला संख्या' }, { key: 'thana', label: 'थाना' },
        { key: 'district', label: 'जिला' }, { key: 'section', label: 'धारा' }, { key: 'crimeType', label: 'अपराध का प्रकार' },
    ],
};

// Map for Other Documents (flat structure)
const OTHER_DOCUMENTS_MAP = {
    adharCard: "आधार कार्ड", panNumber: "पैन नंबर", passportNo: "पासपोर्ट संख्या", dlNumber: "डीएल नंबर", voterCard: "वोटर कार्ड",
    rationCard: "राशन कार्ड", accountNumber: "खाता संख्या", creditDebitCard: "क्रेडिट/डेबिट कार्ड", armLicence: "आर्म लाइसेंस",
    emailId: "ईमेल आईडी", facebookId: "फेसबुक आईडी", twitterId: "ट्विटर आईडी", instagramId: "इंस्टाग्राम आईडी", otherId: "अन्य आईडी",
};


// --- Main Page Component ---
const EditDossierPage = () => {
    const { id } = useParams(); // Dossier ID
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dossierId, setDossierId] = useState(null);
    const [hsId, setHsId] = useState('');
    const [hsNo, setHsNo] = useState('');

    // State for simple/nested objects
    const [criminalBasicInfo, setCriminalBasicInfo] = useState({});
    const [permanentAddress, setPermanentAddress] = useState({});
    const [otherDocuments, setOtherDocuments] = useState({});
    const [economicStatus, setEconomicStatus] = useState({});

    // State for mandatory editor details (includes File object)
    const [editedBy, setEditedBy] = useState(initialEditedByState);

    // State for array fields
    const [last10YearsActivities, setLast10YearsActivities] = useState([]);
    const [relatives, setRelatives] = useState([]);
    const [vehicleDetails, setVehicleDetails] = useState([]);
    const [jailPunishments, setJailPunishments] = useState([]);
    const [coAccusedDetails, setCoAccusedDetails] = useState([]);
    const [guarantors, setGuarantors] = useState([]);
    const [advocates, setAdvocates] = useState([]);
    const [criminalHistory, setCriminalHistory] = useState([]);

    // NEW: temp document uploads
    const [otherDocumentsFiles, setOtherDocumentsFiles] = useState([]);
    const [economicStatusFiles, setEconomicStatusFiles] = useState([]);


    const [relativeImages, setRelativeImages] = useState({});
    const [coAccusedImages, setCoAccusedImages] = useState({});
    const [guarantorImages, setGuarantorImages] = useState({});



    // Single field change handler (for flat/nested objects)
    const handleChange = (setState) => (e) => {
        const { name, value } = e.target;
        setState(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    // Handler for EditedBy details (non-image fields)
    const handleEditedByChange = (e) => {
        const { name, value } = e.target;
        setEditedBy(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    // Handler for image capture (sets the File object)
    const handleImageCapture = useCallback((file) => {
        setEditedBy(prevState => ({ ...prevState, liveImage: file }));
    }, []);

    // Data fetching (Get the dossier to edit)
    const fetchDossierData = useCallback(async () => {
        if (!id) {
            toast.error("डोजियर ID URL में गायब है।");
            setIsLoading(false);
            return;
        }

        setIsLoading(true);

        try {
            const response = await api.get(`/hs/hs-detail-page/${id}`);
            const dossier = response.data.dossier;
            const hsRecord = response.data.hs;

            if (!dossier) {
                toast.error("डोजियर रिकॉर्ड नहीं मिला।");
                navigate(-1);
                return;
            }

            setDossierId(dossier._id)
            setHsNo(hsRecord?.hs_no || 'N/A');
            setHsId(dossier.hs_id); // Save HS ID to navigate back

            // Initialize states with fetched data, using empty objects/arrays as fallback
            setCriminalBasicInfo(dossier.criminalBasicInfo || {});
            setPermanentAddress(dossier.permanentAddress || initialAddressState);
            setOtherDocuments(dossier.otherDocuments || initialOtherDocumentsState);
            setEconomicStatus(dossier.economicStatus || initialEconomicStatusState);

            setLast10YearsActivities(dossier.last10YearsActivities || []);
            setRelatives(dossier.relatives || []);
            setVehicleDetails(dossier.vehicleDetails || []);
            setJailPunishments(dossier.jailPunishments || []);
            setCoAccusedDetails(dossier.coAccusedDetails || []);
            setGuarantors(dossier.guarantors || []);
            setAdvocates(dossier.advocates || []);
            setCriminalHistory(dossier.criminalHistory || []);

        } catch (err) {
            console.error("Data Fetch Error:", err);
            toast.error(err.response?.data?.message || 'डोजियर डेटा प्राप्त करने में विफल।');
            navigate(-1);
        } finally {
            setIsLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchDossierData();
    }, [fetchDossierData]);

    // --- Submission Handler ---
    const handleSubmit = async (e) => {
        e.preventDefault();

        // --- Validation Check ---
        if (!editedBy.editorName || !editedBy.editorPno || !editedBy.editorPhone || !editedBy.liveImage) {
            toast.error("कृपया 'संपादित करने वाले अधिकारी का विवरण' अनुभाग में सभी अनिवार्य फ़ील्ड भरें और **लाइव फोटो कैप्चर** करें।");
            return;
        }

        setIsSubmitting(true);

        // Prepare data for submission: 
        const updates = {
            criminalBasicInfo,
            permanentAddress,
            otherDocuments,
            economicStatus,
            last10YearsActivities,
            relatives,
            vehicleDetails,
            jailPunishments,
            coAccusedDetails,
            guarantors,
            advocates,
            criminalHistory,
        };

        const formData = new FormData();

        // 1. Append all JSON updates as a single field
        formData.append('updates', JSON.stringify(updates));

        // Co-accused images - indexed so a missing photo on one entry never
        // shifts another entry's photo onto the wrong person.
        Object.entries(coAccusedImages).forEach(([idx, file]) => {
            if (file) formData.append(`coAccusedImg_${idx}`, file);
        });


        // Guarantor images
        Object.entries(guarantorImages).forEach(([idx, file]) => {
            if (file) formData.append(`guarantorImg_${idx}`, file);
        });


        // Relative images
        Object.entries(relativeImages).forEach(([idx, file]) => {
            if (file) formData.append(`relativeImg_${idx}`, file);
        });

        // --- Other Documents ---
        otherDocumentsFiles.forEach(file => {
            formData.append('otherDocuments', file);
        });

        // --- Economic Status ---
        economicStatusFiles.forEach(file => {
            formData.append('economicStatusDocuments', file);
        });

        // --- Array Sections ---
        last10YearsActivities.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`last10Years_docs_${index}`, file);
            });
        });

        relatives.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`relatives_docs_${index}`, file);
            });
        });

        vehicleDetails.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`vehicle_docs_${index}`, file);
            });
        });

        jailPunishments.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`jailPunishment_docs_${index}`, file);
            });
        });

        coAccusedDetails.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`coAccused_docs_${index}`, file);
            });
        });

        guarantors.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`guarantor_docs_${index}`, file);
            });
        });

        advocates.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`advocate_docs_${index}`, file);
            });
        });

        criminalHistory.forEach((item, index) => {
            item.newDocuments?.forEach(file => {
                formData.append(`criminalHistory_docs_${index}`, file);
            });
        });


        // 2. Append the live image file with key 'img' (matching server expectation)
        formData.append('img', editedBy.liveImage);

        // 3. Append mandatory officer details (as they might be used for logging/history)
        formData.append('editorName', editedBy.editorName);
        formData.append('editorPno', editedBy.editorPno);
        formData.append('editorPhone', editedBy.editorPhone);


        try {
            const response = await api.put(`/dossier/update/${dossierId}`, formData);

            toast.success(response.data.message || 'डोजियर सफलतापूर्वक अपडेट किया गया।');

            // Navigate back to the details page using HS ID
            navigate(`/hs/hs-detail-page/${hsId}`);

        } catch (error) {
            console.error("Dossier Update Error:", error);
            const errorMessage = error.response?.data?.message || 'डोजियर अपडेट करने में विफल रहा।';
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };


    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-orange-50 dark:bg-ink-950">
                <motion.div
                    // animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                    <Loader2 className="w-12 h-12 text-orange-600 dark:text-accent-400" />
                </motion.div>
                <p className="ml-4 text-xl font-medium text-orange-700 dark:text-accent-300">डोजियर लोड हो रहा है...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper-50 p-4 dark:bg-ink-950 sm:p-8">
            <motion.div
                className="max-w-7xl mx-auto bg-white dark:bg-ink-900 shadow-2xl rounded-3xl p-6 sm:p-10 border-t-8 border-green-600"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                {/* --- Header & Action Button --- */}
                <header className="mb-10 pb-4 border-b border-green-200 flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div>
                        <h1 className="text-4xl font-extrabold text-green-700 flex items-center gap-3">
                            <Edit className='w-9 h-9 text-green-600' /> डोजियर संपादित करें
                        </h1>
                        <p className="text-gray-600 dark:text-ink-300 mt-2 text-lg">
                            HS नंबर: <span className="font-mono bg-orange-100 dark:bg-accent-900/30 px-3 py-1 rounded-full text-orange-800 dark:text-accent-300 font-bold">{hsNo || 'N/A'}</span>
                        </p>
                    </div>

                    <div className='flex gap-4 mt-4 md:mt-0'>
                        <motion.button
                            onClick={() => navigate(`/hs/hs-detail-page/${hsId}`)}
                            type="button"
                            className="px-6 py-3 rounded-full font-bold transition duration-300 ease-in-out flex items-center justify-center gap-2 bg-gray-500 text-white hover:bg-gray-600 shadow-lg"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <X className="w-5 h-5" /> रद्द करें
                        </motion.button>
                        <motion.button
                            onClick={handleSubmit}
                            type="submit"
                            disabled={isSubmitting}
                            className={`px-6 py-3 rounded-full font-bold transition duration-300 ease-in-out flex items-center justify-center gap-2 ${isSubmitting ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                                } text-white shadow-lg`}
                            whileHover={!isSubmitting ? { scale: 1.05 } : {}}
                            whileTap={!isSubmitting ? { scale: 0.95 } : {}}
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Save className="w-5 h-5" />
                            )}
                            {isSubmitting ? 'अपडेट सेव हो रहा है...' : 'अपडेट सेव करें'}
                        </motion.button>
                    </div>
                </header>

                {/* --- Form Starts Here --- */}
                <form className="space-y-12" onSubmit={handleSubmit} encType="multipart/form-data">

                    {/* NEW: Edited By Officer Details (Mandatory) */}
                    <SectionTitle title="संपादित करने वाले अधिकारी का विवरण (अनिवार्य)" Icon={BadgeCheck} />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                        className="p-6 bg-red-50 dark:bg-danger-500/10 rounded-xl border-2 border-red-300 shadow-md space-y-4"
                    >
                        <div className="flex items-center text-red-700 font-bold mb-4">
                            <AlertTriangle className="w-5 h-5 mr-2" /> सभी फ़ील्ड और **लाइव फोटो कैप्चर** अनिवार्य हैं।
                        </div>
                        <div className="grid md:grid-cols-4 gap-6">
                            <FormInput label="नाम" name="editorName" value={editedBy.editorName} onChange={handleEditedByChange} required={true} />
                            <FormInput label="पी.नंबर" name="editorPno" value={editedBy.editorPno} onChange={handleEditedByChange} required={true} />
                            <FormInput label="मोबाइल नंबर" name="editorPhone" value={editedBy.editorPhone} onChange={handleEditedByChange} required={true} />

                            {/* Custom Camera Capture Component */}
                            <CameraCaptureInput
                                label="लाइव फोटो कैप्चर"
                                required={true}
                                onCapture={handleImageCapture} // Callback to set liveImage in state
                                previewFile={editedBy.liveImage} // Image File object for preview
                            />
                        </div>
                    </motion.div>
                    <hr className="border-2 border-dashed border-orange-200 dark:border-ink-800 my-10" />

                    {/* 2. Criminal Basic Info (Editable) */}
                    <SectionTitle title="अपराधी की बुनियादी जानकारी" Icon={User} />
                    <div className="grid md:grid-cols-4 gap-6">
                        <FormInput label="क्रम संख्या" name="serialNumber" value={criminalBasicInfo.serialNumber} onChange={handleChange(setCriminalBasicInfo)} />
                        <FormInput label="पिता/पति का नाम" name="fatherOrHusbandName" value={criminalBasicInfo.fatherOrHusbandName} onChange={handleChange(setCriminalBasicInfo)} />
                        <FormInput label="नया मोबाइल" name="newMobile" value={criminalBasicInfo.newMobile} onChange={handleChange(setCriminalBasicInfo)} />
                        <FormInput label="पुराना मोबाइल" name="oldMobile" value={criminalBasicInfo.oldMobile} onChange={handleChange(setCriminalBasicInfo)} />
                    </div>

                    {/* 3. Permanent Address (Editable) */}
                    <SectionTitle title="स्थायी पता" Icon={MapPin} />
                    <div className="grid md:grid-cols-4 gap-6">
                        <FormInput label="गाँव/क्षेत्र/थाना" name="village_area_thana" value={permanentAddress.village_area_thana} onChange={handleChange(setPermanentAddress)} />
                        <FormInput label="जिला" name="district" value={permanentAddress.district} onChange={handleChange(setPermanentAddress)} />
                        <FormInput label="राज्य" name="state" value={permanentAddress.state} onChange={handleChange(setPermanentAddress)} />
                        <FormInput label="अक्षांश/देशांतर" name="lat_long" value={permanentAddress.lat_long} onChange={handleChange(setPermanentAddress)} />
                    </div>

                    {/* 4. Other Documents (Editable) */}
                    <SectionTitle title="अन्य दस्तावेज़ और संपर्क" Icon={FileText} />
                    <div className="grid  grid-cols-1 md:grid-cols-2 lg:grid-cols-4  gap-4 lg:gap-6">
                        {Object.entries(OTHER_DOCUMENTS_MAP).map(([key, label]) => (
                            <FormInput
                                key={key}
                                label={label}
                                name={key}
                                value={otherDocuments[key]}
                                onChange={handleChange(setOtherDocuments)}
                            />
                        ))}

                    </div>
                    <DocumentsViewer documents={otherDocuments?.documents_url} />

                    <DocumentUpload
                        files={otherDocumentsFiles}
                        setFiles={setOtherDocumentsFiles}
                    />

                    {/* 5. Economic Status (Editable) */}
                    <SectionTitle title="आर्थिक स्थिति" Icon={DollarSign} />
                    <div className="grid md:grid-cols-2 gap-6">
                        <FormInput label="आय स्रोत का विवरण" name="incomeSourceDetail" value={economicStatus.incomeSourceDetail} onChange={handleChange(setEconomicStatus)} isTextArea={true} />
                        <FormInput label="वर्तमान स्थिति का विवरण" name="currentStatusDetail" value={economicStatus.currentStatusDetail} onChange={handleChange(setEconomicStatus)} isTextArea={true} />
                    </div>
                    <DocumentsViewer documents={economicStatus?.documents_url} />
                    <DocumentUpload
                        files={economicStatusFiles}
                        setFiles={setEconomicStatusFiles}
                    />


                    {/* Array Sections (Editable) */}

                    {/* 6. Last 10 Years Activities */}
                    <ArrayFormSection
                        title="पिछले 10 वर्षों की गतिविधियाँ"
                        Icon={Clock}
                        data={last10YearsActivities}
                        setState={setLast10YearsActivities}
                        fieldMap={FORM_FIELD_MAPS.last10YearsActivities}
                        initialItemState={initialLast10YearsActivityState}
                    />

                    {/* 7. Relatives */}
                    <ArrayFormSection
                        title="सगे सम्बन्धी"
                        Icon={Users}
                        data={relatives}
                        setState={setRelatives}
                        fieldMap={FORM_FIELD_MAPS.relatives}
                        initialItemState={initialRelativesState}
                        imageState={relativeImages}
                        setImageState={setRelativeImages}
                    />

                    {/* 8. Vehicle Details */}
                    <ArrayFormSection
                        title="वाहन विवरण"
                        Icon={Car}
                        data={vehicleDetails}
                        setState={setVehicleDetails}
                        fieldMap={FORM_FIELD_MAPS.vehicleDetails}
                        initialItemState={initialVehicleDetailState}
                    />

                    {/* 9. Jail/Punishment Details */}
                    <ArrayFormSection
                        title="जेल / सजा विवरण"
                        Icon={Gavel}
                        data={jailPunishments}
                        setState={setJailPunishments}
                        fieldMap={FORM_FIELD_MAPS.jailPunishments}
                        initialItemState={initialJailPunishmentState}
                    />

                    {/* 10. Co-Accused Details */}
                    <ArrayFormSection
                        title="सह-अभियुक्त का विवरण"
                        Icon={Zap}
                        data={coAccusedDetails}
                        setState={setCoAccusedDetails}
                        fieldMap={FORM_FIELD_MAPS.coAccusedDetails}
                        initialItemState={initialCoAccusedState}
                        imageState={coAccusedImages}
                        setImageState={setCoAccusedImages}
                    />

                    {/* 11. Guarantors */}
                    <ArrayFormSection
                        title="जमानतदार"
                        Icon={FileText}
                        data={guarantors}
                        setState={setGuarantors}
                        fieldMap={FORM_FIELD_MAPS.guarantors}
                        initialItemState={initialGuarantorState}
                        imageState={guarantorImages}
                        setImageState={setGuarantorImages}
                    />

                    {/* 12. Advocates */}
                    <ArrayFormSection
                        title="अधिवक्ता"
                        Icon={Briefcase}
                        data={advocates}
                        setState={setAdvocates}
                        fieldMap={FORM_FIELD_MAPS.advocates}
                        initialItemState={initialAdvocateState}
                    />

                    {/* 13. Criminal History */}
                    <ArrayFormSection
                        title="आपराधिक इतिहास"
                        Icon={FileText}
                        data={criminalHistory}
                        setState={setCriminalHistory}
                        fieldMap={FORM_FIELD_MAPS.criminalHistory}
                        initialItemState={initialCriminalHistoryState}
                    />

                    {/* --- Bottom Save Button --- */}
                    <div className="flex justify-center pt-8 border-t border-green-200">
                        <motion.button
                            onClick={handleSubmit}
                            type="submit"
                            disabled={isSubmitting}
                            className={`px-10 py-4 rounded-full font-bold text-lg transition duration-300 ease-in-out flex items-center justify-center gap-3 ${isSubmitting ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                                } text-white shadow-2xl`}
                            whileHover={!isSubmitting ? { scale: 1.05 } : {}}
                            whileTap={!isSubmitting ? { scale: 0.95 } : {}}
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <Save className="w-6 h-6" />
                            )}
                            {isSubmitting ? 'डेटा सेव किया जा रहा है...' : 'अंतिम अपडेट सेव करें'}
                        </motion.button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default EditDossierPage;