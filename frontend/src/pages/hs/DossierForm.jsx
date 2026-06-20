import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, Plus, X, Upload, User, Zap, Camera, RefreshCw, Smartphone, MapPin, DollarSign, Clock, Users, Car, Gavel, FileText, BadgeCheck, Briefcase } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api } from '../../utils/api';
import { motion } from 'framer-motion';
import RowImageUpload from '../../components/RowImageUpload';
import DocumentUpload from '../../components/DocumentUpload';

// --- Utility Components ---

const InputField = ({ label, name, value, onChange, placeholder = "", type = "text", isRequired = false, minLength }) => (
    <motion.div
        className="flex flex-col space-y-1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
    >
        <label htmlFor={name} className="text-sm font-medium text-gray-700 dark:text-ink-200">
            {label} {isRequired && <span className="text-red-500">*</span>}
        </label>
        <input
            type={type}
            id={name}
            name={name}
            value={value || ""}
            onChange={onChange}
            placeholder={placeholder}
            minLength={minLength}
            required={isRequired}
            className="p-3 border border-orange-300 dark:border-accent-900/40 rounded-xl bg-white dark:bg-ink-900 text-gray-800 dark:text-ink-100 focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition duration-200 ease-in-out shadow-sm"
        />
    </motion.div>
);

const SectionTitle = ({ title, Icon }) => (
    <motion.h2
        className="text-2xl font-extrabold text-orange-800 dark:text-accent-300 mb-6 flex items-center gap-3 border-b-4 border-orange-500 pb-3"
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, delay: 0.1 }}
    >
        <Icon className="w-7 h-7 text-orange-600 dark:text-accent-400" /> {title}
    </motion.h2>
);

const OrangeButton = ({ children, onClick, disabled = false, type = "button", className = "", Icon, variant = "primary" }) => {
    const baseStyle = "px-6 py-3 rounded-full font-bold transition duration-300 ease-in-out flex items-center justify-center gap-2";
    let colorStyle = "";

    if (variant === "primary") {
        colorStyle = disabled
            ? 'bg-orange-300 text-gray-500 dark:text-ink-400 cursor-not-allowed'
            : 'bg-orange-600 text-white hover:bg-orange-700 shadow-xl hover:shadow-2xl';
    } else if (variant === "secondary") {
        colorStyle = disabled
            ? 'bg-gray-200 dark:bg-ink-700 text-gray-500 dark:text-ink-400 cursor-not-allowed'
            : 'bg-white dark:bg-ink-900 text-orange-600 dark:text-accent-400 border-2 border-orange-600 hover:bg-orange-50 shadow-md';
    } else if (variant === "danger") {
        colorStyle = 'bg-red-500 text-white hover:bg-red-600 shadow-md';
    }

    return (
        <motion.button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${baseStyle} ${colorStyle} ${className}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            {Icon && <Icon className="w-5 h-5" />}
            {children}
        </motion.button>
    );
};

// --- Camera Capture Component (FIXED) ---
const CameraCapture = ({ imgFile, setImgFile }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);

    const startCamera = async () => {
        setError(null);
        setImgFile(null);
        stopCamera(); // Ensure any previous stream is stopped

        try {
            // 1. Get the media stream
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            setStream(mediaStream);
            setIsCameraActive(true); // 2. Trigger component to render <video>
        } catch (err) {
            console.error("कैमरा एक्सेस में त्रुटि:", err);
            setError("कैमरा एक्सेस नहीं हो सका। कृपया अनुमति दें।");
            setIsCameraActive(false);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setIsCameraActive(false);
    };

    // FIX: Assign stream to video element after it has rendered
    useEffect(() => {
        if (isCameraActive && stream && videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(e => console.error("Video play error:", e));
        }

        // Cleanup function
        return () => {
            // This ensures the stream is stopped if the component unmounts or dependencies change
        };
    }, [isCameraActive, stream]);


    const captureImage = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Set canvas dimensions to match video stream
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Draw image to canvas
            canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

            // Convert canvas image to Blob/File
            canvas.toBlob((blob) => {
                const file = new File([blob], "officer_photo.jpg", { type: 'image/jpeg' });
                setImgFile(file);
                stopCamera();
            }, 'image/jpeg', 0.95);
        }
    };

    const handleRecapture = () => {
        setImgFile(null);
        startCamera();
    };

    // The main cleanup remains the same, but handled by the useEffect above


    return (
        <div className="md:col-span-3 p-4 bg-white dark:bg-ink-900 border-2 border-orange-100 dark:border-ink-800 rounded-xl shadow-inner">
            <label className="text-sm font-bold text-orange-700 dark:text-accent-300 mb-2 block">
                अधिकारी की तस्वीर
            </label>

            {imgFile ? (
                // Image Preview
                <div className="space-y-3">
                    <img
                        src={URL.createObjectURL(imgFile)}
                        alt="Captured Preview"
                        className="w-full max-h-96 object-contain rounded-lg border-2 border-orange-400"
                    />
                    <OrangeButton onClick={handleRecapture} Icon={RefreshCw} variant="secondary">
                        तस्वीर पुनः लें
                    </OrangeButton>
                </div>
            ) : isCameraActive ? (
                // Camera View
                <div className="space-y-3">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        // Removed transform scale-x-[-1] for general compatibility
                        className="w-full max-h-96 object-cover rounded-lg border-2 border-orange-400"
                    />
                    <canvas ref={canvasRef} className="hidden"></canvas>
                    <div className='flex justify-between gap-4'>
                        <OrangeButton type='button' onClick={captureImage} Icon={Camera} className='flex-grow'>
                            कैप्चर करें
                        </OrangeButton>
                        <OrangeButton onClick={stopCamera} Icon={X} variant="danger" className='w-1/4'>
                            बंद करें
                        </OrangeButton>
                    </div>
                </div>
            ) : (
                // Initial State
                <div className='flex flex-col items-center justify-center p-6 border-2 border-dashed border-orange-400 rounded-lg bg-orange-50 dark:bg-ink-950'>
                    {error && <p className='text-red-500 mb-2'>{error}</p>}
                    <OrangeButton onClick={startCamera} Icon={Camera}>
                        कैमरा शुरू करें
                    </OrangeButton>
                </div>
            )}
        </div>
    );
};


// --- Form Section Components (Translated to Hindi) ---

// 1. OFFICER DETAILS
const CreatedByOfficerForm = ({ officerData, handleChange, imgFile, setImgFile }) => {
    return (
        <div className="grid md:grid-cols-3 gap-6">
            <InputField
                label="अधिकारी का नाम"
                name="name"
                value={officerData.name}
                onChange={(e) => handleChange('createdByOfficer', e)}
                isRequired
            />
            <InputField
                label="पी.नंबर (पुलिस नंबर)"
                name="pno"
                value={officerData.pno}
                onChange={(e) => handleChange('createdByOfficer', e)}
                isRequired
            />
            <InputField
                label="मोबाइल नंबर"
                name="mobile"
                value={officerData.mobile}
                onChange={(e) => handleChange('createdByOfficer', e)}
                type="tel"
                isRequired
            />
            <CameraCapture imgFile={imgFile} setImgFile={setImgFile} />
        </div>
    );
};


// 2. BASIC CRIMINAL INFO
const CriminalBasicInfoForm = ({ basicInfoData, handleChange }) => (
    <div className="grid md:grid-cols-4 gap-6">
        <InputField label="क्रम संख्या" name="serialNumber" value={basicInfoData.serialNumber} onChange={(e) => handleChange('criminalBasicInfo', e)} />
        {/*     <InputField label="अपराधी का नाम" name="criminalName" value={basicInfoData.criminalName} onChange={(e) => handleChange('criminalBasicInfo', e)} isRequired /> */}
        <InputField label="पिता/पति का नाम" name="fatherOrHusbandName" value={basicInfoData.fatherOrHusbandName} onChange={(e) => handleChange('criminalBasicInfo', e)} isRequired />
        <InputField label="नया मोबाइल" name="newMobile" value={basicInfoData.newMobile} onChange={(e) => handleChange('criminalBasicInfo', e)} type="tel" isRequired />
        <InputField label="पुराना मोबाइल" name="oldMobile" value={basicInfoData.oldMobile} onChange={(e) => handleChange('criminalBasicInfo', e)} type="tel" />
    </div>
);

// 3. ADDRESS (Reusable)
const AddressForm = ({ addressData, handleChange, sectionKey, title }) => (
    <>
        <SectionTitle title={title} Icon={MapPin} />
        <div className="grid md:grid-cols-4 gap-6">
            <InputField label="गाँव/क्षेत्र/थाना" name="village_area_thana" value={addressData.village_area_thana} onChange={(e) => handleChange(sectionKey, e)} />
            <InputField label="जिला" name="district" value={addressData.district} onChange={(e) => handleChange(sectionKey, e)} />
            <InputField label="राज्य" name="state" value={addressData.state} onChange={(e) => handleChange(sectionKey, e)} />
            <InputField label="अक्षांश/देशांतर" name="lat_long" value={addressData.lat_long} onChange={(e) => handleChange(sectionKey, e)} placeholder="उदाहरण: 28.7041, 77.1025" />
        </div>
    </>
);


// 4. OTHER DOCUMENTS
const OtherDocumentsForm = ({ docsData, handleChange }) => (
    <div className="grid md:grid-cols-4 gap-6">
        <InputField label="आधार कार्ड" name="adharCard" value={docsData.adharCard} onChange={(e) => handleChange('otherDocuments', e)} isRequired />
        <InputField label="पैन नंबर" name="panNumber" value={docsData.panNumber} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="पासपोर्ट संख्या" name="passportNo" value={docsData.passportNo} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="डीएल नंबर" name="dlNumber" value={docsData.dlNumber} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="वोटर कार्ड" name="voterCard" value={docsData.voterCard} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="राशन कार्ड" name="rationCard" value={docsData.rationCard} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="खाता संख्या" name="accountNumber" value={docsData.accountNumber} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="क्रेडिट/डेबिट कार्ड" name="creditDebitCard" value={docsData.creditDebitCard} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="आर्म लाइसेंस" name="armLicence" value={docsData.armLicence} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="ईमेल आईडी" name="emailId" value={docsData.emailId} onChange={(e) => handleChange('otherDocuments', e)} type="email" />
        <InputField label="फेसबुक आईडी" name="facebookId" value={docsData.facebookId} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="ट्विटर आईडी" name="twitterId" value={docsData.twitterId} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="इंस्टाग्राम आईडी" name="instagramId" value={docsData.instagramId} onChange={(e) => handleChange('otherDocuments', e)} />
        <InputField label="अन्य आईडी" name="otherId" value={docsData.otherId} onChange={(e) => handleChange('otherDocuments', e)} />
        <DocumentUpload
            files={docsData.documents_url || []}
            setFiles={(files) =>
                handleChange('otherDocuments', { target: { name: 'documents_url', value: files } })
            }
        />

    </div>
);


// 5. ECONOMIC STATUS
const EconomicStatusForm = ({ economicData, handleChange }) => (
    <div className="grid md:grid-cols-2 gap-6">
        <InputField label="आय स्रोत का विवरण" name="incomeSourceDetail" value={economicData.incomeSourceDetail} onChange={(e) => handleChange('economicStatus', e)} />
        <InputField label="वर्तमान स्थिति का विवरण" name="currentStatusDetail" value={economicData.currentStatusDetail} onChange={(e) => handleChange('economicStatus', e)} />
        <DocumentUpload
            files={economicData.documents_url || []}
            setFiles={(files) =>
                handleChange('economicStatus', { target: { name: 'documents_url', value: files } })
            }
        />

    </div>
);


// 6. DYNAMIC ARRAY FIELDS (Translated to Hindi)
const ArrayFormSection = ({ title, Icon, items, setItem, itemSchemaFields, imageState, setImageState }) => {
    const handleItemChange = (index, e) => {
        const { name, value } = e.target;
        const newItems = items.map((item, i) =>
            i === index ? { ...item, [name]: value } : item
        );
        setItem(newItems);
    };

    const handleImageChange = (index, file) => {
        setImageState(prev => ({
            ...prev,
            [index]: file
        }));
    };


    const addItem = () => {
        const newItem = itemSchemaFields.reduce((acc, field) => ({ ...acc, [field.name]: "" }), {});
        setItem([...items, newItem]);
    };

    const removeItem = (index) => {
        setItem(items.filter((_, i) => i !== index));
    };

    return (
        <motion.div
            className="space-y-6"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
        >
            <div className="flex justify-between items-center mb-4 mt-6">
                <SectionTitle title={title} Icon={Icon} />
                <OrangeButton onClick={addItem} className="!p-3 !text-sm" Icon={Plus}>
                    जोड़ें
                </OrangeButton>
            </div>

            <div className="space-y-6">
                {items.map((item, index) => (
                    <motion.div
                        key={index}
                        className="border border-orange-300 dark:border-accent-900/40 p-6 rounded-xl bg-orange-50 dark:bg-ink-950/50 relative shadow-md"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", stiffness: 100 }}
                    >
                        <h4 className="font-bold text-lg text-orange-700 dark:text-accent-300 mb-4">प्रविष्टि #{index + 1}</h4>
                        <OrangeButton onClick={() => removeItem(index)} Icon={X} variant="danger" className="absolute top-4 right-4 !p-2 !text-sm">
                            हटाएँ
                        </OrangeButton>

                        <div className={`grid gap-4 ${itemSchemaFields.length > 3 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
                            {itemSchemaFields.map((field) => (
                                <InputField
                                    key={field.name}
                                    label={field.label}
                                    name={field.name}
                                    value={item[field.name]}
                                    onChange={(e) => handleItemChange(index, e)}
                                    type={field.type}
                                    placeholder={field.placeholder}
                                />
                            ))}
                            {/* IMAGE UPLOAD */}
                            {imageState && <RowImageUpload
                                file={imageState?.[index]}
                                onChange={(file) => handleImageChange(index, file)}
                            />}

                            {/* DOCUMENT UPLOAD */}
                            <DocumentUpload
                                files={item.documents_url || []}
                                setFiles={(files) => {
                                    const newArr = [...items];
                                    newArr[index].documents_url = files;
                                    setItem(newArr);
                                }}
                            />


                        </div>
                    </motion.div>
                ))}
                {items.length === 0 && (
                    <p className="text-center text-gray-500 dark:text-ink-400 italic p-4 bg-gray-100 dark:bg-ink-800 rounded-lg">
                        'जोड़ें' बटन पर क्लिक करके {title.toLowerCase()} का विवरण दर्ज करें।
                    </p>
                )}
            </div>
        </motion.div>
    );
};


// --- Schema Definitions for Array Forms (Translated) ---
const last10YearsFields = [
    { name: 'residencePlace', label: 'निवास स्थान' },
    { name: 'workDone', label: 'किया गया कार्य' },
    { name: 'companyOrPersonName', label: 'कंपनी/व्यक्ति का नाम' },
    { name: 'workplaceAddress', label: 'कार्यस्थल का पता' },
    { name: 'latLong', label: 'अक्षांश/देशांतर', placeholder: 'उदा: 28.7041, 77.1025' },
];

const relativesFields = [
    { name: 'relation', label: 'संबंध' },
    { name: 'name', label: 'नाम' },
    { name: 'fatherOrHusbandName_Mobile', label: 'पिता/पति का नाम और मोबाइल' },
    { name: 'address', label: 'पता' },
    { name: 'latLong', label: 'अक्षांश/देशांतर', placeholder: 'उदा: 28.7041, 77.1025' },
];

const vehicleFields = [
    { name: 'vehicleType', label: 'वाहन का प्रकार' },
    { name: 'registrationNumber', label: 'पंजीकरण संख्या' },
    { name: 'companyName', label: 'कंपनी का नाम (मेक)' },
    { name: 'color', label: 'रंग' },
    { name: 'other', label: 'अन्य विवरण' },
];

const jailPunishmentFields = [
    { name: 'punishmentType', label: 'सजा का प्रकार' },
    { name: 'caseNumber', label: 'मामला संख्या' },
    { name: 'thanaDistrict', label: 'थाना और जिला' },
    { name: 'crimeDetail', label: 'अपराध का विवरण' },
    { name: 'crimeSection', label: 'अपराध धारा' },
    { name: 'punishmentDuration', label: 'सजा की अवधि' },
];

const coAccusedFields = [
    { name: 'caseNumber', label: 'मामला संख्या' },
    { name: 'thanaDistrict', label: 'थाना और जिला' },
    { name: 'coAccusedName_Mobile', label: 'सह-अभियुक्त का नाम और मोबाइल' },
    { name: 'fatherName_Mobile', label: 'पिता का नाम और मोबाइल' },
    { name: 'address', label: 'पता' },
    { name: 'latLong', label: 'अक्षांश/देशांतर', placeholder: 'उदा: 28.7041, 77.1025' },
];

const guarantorFields = [
    { name: 'caseNumber', label: 'मामला संख्या' },
    { name: 'thanaDistrict', label: 'थाना और जिला' },
    { name: 'guarantorName_Mobile', label: 'जमानतदार का नाम और मोबाइल' },
    { name: 'fatherName_Mobile', label: 'पिता का नाम और मोबाइल' },
    { name: 'address', label: 'पता' },
];

const advocateFields = [
    { name: 'caseNumber', label: 'मामला संख्या' },
    { name: 'thanaDistrict', label: 'थाना और जिला' },
    { name: 'advocateName_Mobile', label: 'अधिवक्ता का नाम और मोबाइल' },
    { name: 'fatherName_Mobile', label: 'पिता का नाम और मोबाइल' },
    { name: 'address', label: 'पता' },
];

const criminalHistoryFields = [
    { name: 'caseNumber', label: 'मामला संख्या' },
    { name: 'thana', label: 'थाना' },
    { name: 'district', label: 'जिला' },
    { name: 'section', label: 'धारा' },
    { name: 'crimeType', label: 'अपराध का प्रकार' },
];


// --- Main Component ---

const DossierForm = () => {
    const { hs_no, hs_id } = useParams(); // URL से पैरामीटर प्राप्त करें
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        hs_no: hs_no || '',
        hs_id: hs_id || '',
        createdByOfficer: { name: '', pno: '', mobile: '' },
        criminalBasicInfo: {},
        permanentAddress: {},
        otherDocuments: {},
        economicStatus: {},
        last10YearsActivities: [],
        relatives: [],
        vehicleDetails: [],
        jailPunishments: [],
        coAccusedDetails: [],
        guarantors: [],
        advocates: [],
        criminalHistory: [],
    });
    const [imgFile, setImgFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);


    const [relativeImages, setRelativeImages] = useState({});
    const [coAccusedImages, setCoAccusedImages] = useState({});
    const [guarantorImages, setGuarantorImages] = useState({});


    // URL पैरामीटर से hs_no और hs_id सेट करें
    useEffect(() => {
        if (hs_no || hs_id) {
            setFormData(prev => ({
                ...prev,
                hs_no: hs_no || '',
                hs_id: hs_id || ''
            }));
        }
    }, [hs_no, hs_id]);


    // नेस्टेड/ऑब्जेक्ट फ़ील्ड के लिए हैंडलर
    const handleNestedChange = (sectionKey, event) => {
        const { name, value } = event.target;
        setFormData(prev => ({
            ...prev,
            [sectionKey]: {
                ...prev[sectionKey],
                [name]: value,
            },
        }));
    };

    // ऐरे फ़ील्ड के लिए हैंडलर
    const setArrayState = (key) => (newArray) => {
        setFormData(prev => ({ ...prev, [key]: newArray }));
    };

    const stripDocumentsUrl = (data) => {
        if (Array.isArray(data)) {
            return data.map(stripDocumentsUrl);
        }

        if (data && typeof data === "object") {
            const cleaned = {};
            for (const key in data) {
                if (key === "documents_url") continue; // 🔥 REMOVE
                cleaned[key] = stripDocumentsUrl(data[key]);
            }
            return cleaned;
        }

        return data;
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // अधिकारी की जानकारी अनिवार्य है
        if (!formData.createdByOfficer.name || !formData.createdByOfficer.pno || !formData.createdByOfficer.mobile) {
            toast.error('निगरानी अधिकारी के सभी अनिवार्य फ़ील्ड भरें।');
            setIsLoading(false);
            return;
        }

        try {
            // 1. फाइल अपलोड के लिए FormData बनाएं
            const data = new FormData();

            // अधिकारी की तस्वीर
            if (imgFile) {
                data.append('img', imgFile);
            }

            // Co-accused images - one field per array index that actually
            // has a photo (e.g. coAccusedImg_0, coAccusedImg_2), so a missing
            // photo on one entry never shifts another entry's photo onto the
            // wrong person.
            Object.entries(coAccusedImages).forEach(([idx, file]) => {
                if (file) data.append(`coAccusedImg_${idx}`, file);
            });


            // Guarantor images
            Object.entries(guarantorImages).forEach(([idx, file]) => {
                if (file) data.append(`guarantorImg_${idx}`, file);
            });


            // Relative images
            Object.entries(relativeImages).forEach(([idx, file]) => {
                if (file) data.append(`relativeImg_${idx}`, file);
            });

            // 2️⃣ Relatives documents
            formData.relatives.forEach((rel, idx) => {
                rel.documents_url?.forEach(file => {
                    data.append(`relatives_${idx}_documents`, file);
                });
            });

            // 3️⃣ Co-Accused documents
            formData.coAccusedDetails.forEach((co, idx) => {
                co.documents_url?.forEach(file => {
                    data.append(`coAccused_${idx}_documents`, file);
                });
            });

            // 4️⃣ Guarantors documents
            formData.guarantors.forEach((g, idx) => {
                g.documents_url?.forEach(file => {
                    data.append(`guarantor_${idx}_documents`, file);
                });
            });

            // 5️⃣ Advocates documents
            formData.advocates.forEach((a, idx) => {
                a.documents_url?.forEach(file => {
                    data.append(`advocate_${idx}_documents`, file);
                });
            });

            // 6️⃣ Vehicle Details documents
            formData.vehicleDetails.forEach((v, idx) => {
                v.documents_url?.forEach(file => {
                    data.append(`vehicle_${idx}_documents`, file);
                });
            });

            // 7️⃣ Jail/Punishment documents
            formData.jailPunishments.forEach((j, idx) => {
                j.documents_url?.forEach(file => {
                    data.append(`jailPunishment_${idx}_documents`, file);
                });
            });

            // 8️⃣ Last 10 Years Activities documents
            formData.last10YearsActivities.forEach((l, idx) => {
                l.documents_url?.forEach(file => {
                    data.append(`last10Years_${idx}_documents`, file);
                });
            });

            // 9️⃣ Other Documents (single object)
            formData.otherDocuments.documents_url?.forEach(file => {
                data.append(`otherDocuments`, file);
            });

            // 1️⃣0️⃣ Economic Status (single object)
            formData.economicStatus.documents_url?.forEach(file => {
                data.append(`economicStatus`, file);
            });

            // 1️⃣1️⃣ Criminal History documents
            formData.criminalHistory.forEach((c, idx) => {
                c.documents_url?.forEach(file => {
                    data.append(`criminalHistory_${idx}_documents`, file);
                });
            });




            // अन्य सभी फ़ील्ड को JSON स्ट्रिंग के रूप में जोड़ें
            for (const key in formData) {
                const cleanedValue = stripDocumentsUrl(formData[key]);
                data.append(
                    key,
                    typeof cleanedValue === "object"
                        ? JSON.stringify(cleanedValue)
                        : cleanedValue
                );
            }


            // API कॉल (api यूटिलिटी का उपयोग करके)
            const response = await api.post('/dossier/create', data);


            toast.success(response.data.message || 'डोजियर सफलतापूर्वक बनाया गया!');
            // नए डोजियर दृश्य पर नेविगेट करें
            navigate(`/hs/hs-detail-page/${hs_id}`);

        } catch (error) {
            console.error("डोजियर निर्माण त्रुटि:", error);
            const errorMessage = error.response?.data?.message || 'डोजियर बनाने में विफल। सर्वर त्रुटि।';
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const isOfficerDataValid = formData.createdByOfficer.name && formData.createdByOfficer.pno && formData.createdByOfficer.mobile;

    return (
        <div className="min-h-screen bg-paper-50 p-4 dark:bg-ink-950 sm:p-8">
            <motion.div
                className="max-w-7xl mx-auto bg-white dark:bg-ink-900 shadow-2xl rounded-3xl p-6 sm:p-10 border-t-8 border-orange-500"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >

                <header className="mb-10 pb-4 border-b border-orange-200 dark:border-ink-800">
                    <h1 className="text-4xl font-extrabold text-orange-700 dark:text-accent-300 flex items-center gap-3">
                        <FileText className='w-9 h-9 text-orange-600 dark:text-accent-400' /> नया डोजियर बनाएँ
                    </h1>
                    <p className="text-gray-600 dark:text-ink-300 mt-2 text-lg">
                        HS संख्या: <span className="font-mono bg-orange-100 dark:bg-accent-900/30 px-3 py-1 rounded-full text-orange-700 dark:text-accent-300 font-bold">{formData.hs_no || 'N/A'}</span>
                    </p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-12">

                    {/* 1. Monitoring Officer Information (Required) */}
                    <motion.section
                        className="p-8 bg-orange-50 dark:bg-ink-950 border border-orange-300 dark:border-accent-900/40 rounded-2xl shadow-lg"
                        initial={{ scale: 0.95 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 100 }}
                    >
                        <SectionTitle title="निगरानी अधिकारी का विवरण (अनिवार्य)" Icon={BadgeCheck} />
                        <CreatedByOfficerForm
                            officerData={formData.createdByOfficer}
                            handleChange={handleNestedChange}
                            imgFile={imgFile}
                            setImgFile={setImgFile}
                        />
                    </motion.section>

                    <hr className="border-2 border-dashed border-orange-100 dark:border-ink-800" />

                    {/* 2. Criminal Basic Info */}
                    <section className="space-y-6">
                        <SectionTitle title="अपराधी की बुनियादी जानकारी" Icon={User} />
                        <CriminalBasicInfoForm
                            basicInfoData={formData.criminalBasicInfo}
                            handleChange={handleNestedChange}
                        />
                    </section>

                    <hr className="border-2 border-dashed border-orange-100 dark:border-ink-800" />

                    {/* 3. Permanent Address */}
                    <section className="space-y-6">
                        <AddressForm
                            addressData={formData.permanentAddress}
                            handleChange={handleNestedChange}
                            sectionKey="permanentAddress"
                            title="स्थायी पता"
                        />
                    </section>

                    <hr className="border-2 border-dashed border-orange-100 dark:border-ink-800" />

                    {/* 4. Other Documents */}
                    <section className="space-y-6">
                        <SectionTitle title="अन्य दस्तावेज़" Icon={FileText} />
                        <OtherDocumentsForm
                            docsData={formData.otherDocuments}
                            handleChange={handleNestedChange}
                        />
                    </section>

                    <hr className="border-2 border-dashed border-orange-100 dark:border-ink-800" />

                    {/* 5. Economic Status */}
                    <section className="space-y-6">
                        <SectionTitle title="आर्थिक स्थिति" Icon={DollarSign} />
                        <EconomicStatusForm
                            economicData={formData.economicStatus}
                            handleChange={handleNestedChange}
                        />
                    </section>

                    <hr className="border-2 border-dashed border-orange-100 dark:border-ink-800" />

                    {/* 6. Last 10 Years Activities (Array) */}
                    <ArrayFormSection
                        title="पिछले 10 वर्षों की गतिविधियाँ"
                        Icon={Clock}
                        items={formData.last10YearsActivities}
                        setItem={setArrayState('last10YearsActivities')}
                        itemSchemaFields={last10YearsFields}
                    />

                    {/* 7. Relatives (Array) */}
                    <ArrayFormSection
                        title="रिश्तेदार"
                        Icon={Users}
                        items={formData.relatives}
                        setItem={setArrayState('relatives')}
                        itemSchemaFields={relativesFields}
                        imageState={relativeImages}
                        setImageState={setRelativeImages}
                    />

                    {/* 8. Vehicle Details (Array) */}
                    <ArrayFormSection
                        title="वाहन विवरण"
                        Icon={Car}
                        items={formData.vehicleDetails}
                        setItem={setArrayState('vehicleDetails')}
                        itemSchemaFields={vehicleFields}
                    />

                    {/* 9. Jail/Punishment Details (Array) */}
                    <ArrayFormSection
                        title="जेल / सजा विवरण"
                        Icon={Gavel}
                        items={formData.jailPunishments}
                        setItem={setArrayState('jailPunishments')}
                        itemSchemaFields={jailPunishmentFields}
                    />

                    {/* 10. Co-Accused Details (Array) */}
                    <ArrayFormSection
                        title="सह-अभियुक्त का विवरण"
                        Icon={Zap}
                        items={formData.coAccusedDetails}
                        setItem={setArrayState('coAccusedDetails')}
                        itemSchemaFields={coAccusedFields}
                        imageState={coAccusedImages}
                        setImageState={setCoAccusedImages}
                    />

                    {/* 11. Guarantors (Array) */}
                    <ArrayFormSection
                        title="जमानतदार"
                        Icon={FileText}
                        items={formData.guarantors}
                        setItem={setArrayState('guarantors')}
                        itemSchemaFields={guarantorFields}
                        imageState={guarantorImages}
                        setImageState={setGuarantorImages}
                    />

                    {/* 12. Advocates (Array) */}
                    <ArrayFormSection
                        title="अधिवक्ता"
                        Icon={Briefcase}
                        items={formData.advocates}
                        setItem={setArrayState('advocates')}
                        itemSchemaFields={advocateFields}
                    />

                    {/* 13. Criminal History (Array) */}
                    <ArrayFormSection
                        title="आपराधिक इतिहास"
                        Icon={Smartphone}
                        items={formData.criminalHistory}
                        setItem={setArrayState('criminalHistory')}
                        itemSchemaFields={criminalHistoryFields}
                    />

                    <hr className="border-4 border-orange-500 mt-10" />

                    {/* Submit Button */}
                    <div className="flex justify-end pt-4">
                        <OrangeButton
                            type="submit"
                            disabled={isLoading || !isOfficerDataValid || !formData.hs_no}
                            Icon={isLoading ? Loader2 : BadgeCheck}
                            className="text-xl! min-w-[200px]"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="h-6 w-6 animate-spin" />
                                    डोजियर बनाया जा रहा है...
                                </>
                            ) : (
                                'डोजियर जमा करें'
                            )}
                        </OrangeButton>
                    </div>

                    {!isOfficerDataValid && (
                        <p className="text-red-600 text-right mt-2 text-sm font-semibold">
                            * अधिकारी का नाम, पी.नंबर, और मोबाइल नंबर फ़ील्ड अनिवार्य हैं।
                        </p>
                    )}

                </form>
            </motion.div>
        </div>
    );
};

export default DossierForm;