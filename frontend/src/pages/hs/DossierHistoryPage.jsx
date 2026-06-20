// import React, { useEffect, useState, useCallback } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import {
//     Clock, Loader2, BookOpen, ChevronLeft, ChevronRight, AlertTriangle, User,Plus, Phone, Briefcase, FileText, Calendar, GitBranch, X, Check, Eye
// } from 'lucide-react';
// import { toast } from 'react-hot-toast';
// import { motion, AnimatePresence } from 'framer-motion';
// import { api } from '../../utils/api.js'; 

// // --- Utility Components ---

// /**
//  * Renders a standard section title.
//  */
// const SectionTitle = ({ title, Icon }) => (
//     <h2 className="text-3xl font-extrabold text-orange-800 dark:text-accent-300 mb-6 flex items-center gap-3 border-b-2 border-orange-300 dark:border-accent-900/40 pb-3">
//         <Icon className="w-7 h-7 text-orange-600 dark:text-accent-400" /> {title}
//     </h2>
// );

// /**
//  * Renders the pagination controls.
//  */
// const PaginationControls = ({ currentPage, totalPages, onPageChange }) => {
//     if (totalPages <= 1) return null;

//     return (
//         <div className="flex justify-center items-center space-x-4 mt-8">
//             <motion.button
//                 onClick={() => onPageChange(currentPage - 1)}
//                 disabled={currentPage === 1}
//                 className="p-3 bg-orange-500 text-white rounded-lg disabled:bg-gray-300 hover:bg-orange-600 transition duration-150 shadow-md flex items-center gap-1"
//                 whileHover={currentPage !== 1 ? { scale: 1.05 } : {}}
//                 whileTap={currentPage !== 1 ? { scale: 0.95 } : {}}
//             >
//                 <ChevronLeft className="w-5 h-5" /> पिछला
//             </motion.button>
//             <span className="text-lg font-semibold text-gray-700 dark:text-ink-200">
//                 पेज {currentPage} / {totalPages}
//             </span>
//             <motion.button
//                 onClick={() => onPageChange(currentPage + 1)}
//                 disabled={currentPage === totalPages}
//                 className="p-3 bg-orange-500 text-white rounded-lg disabled:bg-gray-300 hover:bg-orange-600 transition duration-150 shadow-md flex items-center gap-1"
//                 whileHover={currentPage !== totalPages ? { scale: 1.05 } : {}}
//                 whileTap={currentPage !== totalPages ? { scale: 0.95 } : {}}
//             >
//                 अगला <ChevronRight className="w-5 h-5" />
//             </motion.button>
//         </div>
//     );
// };

// // --- History Item Components ---

// /**
//  * Utility to format mixed values for display
//  */
// const formatValue = (value) => {
//     if (value === undefined || value === null) return <span className="text-gray-400 dark:text-ink-500 italic">N/A</span>;
//     if (typeof value === 'object') {
//         return <pre className="whitespace-pre-wrap text-xs bg-gray-100 dark:bg-ink-800 p-2 rounded max-h-24 overflow-auto border border-gray-200 dark:border-ink-800">{JSON.stringify(value, null, 2)}</pre>;
//     }
//     return String(value);
// };

// /**
//  * Maps action type to display style
//  */
// const actionMap = {
//     'EDIT': { icon: <Check className="w-4 h-4 text-green-600" />, color: 'bg-green-100 text-green-800', label: 'संपादित' },
//     'ADD': { icon: <Plus className="w-4 h-4 text-blue-600" />, color: 'bg-blue-100 text-blue-800', label: 'जोड़ा गया' },
//     'DELETE': { icon: <X className="w-4 h-4 text-red-600" />, color: 'bg-red-100 text-red-800', label: 'हटाया गया' },
// };

// /**
//  * Renders a single change detail in the list.
//  */
// const ChangeDetail = ({ change }) => {
//     const { icon, color, label } = actionMap[change.action] || {};

//     return (
//         <div className="flex flex-col border-b border-gray-100 py-3 last:border-b-0">
//             <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-2">
//                     <span className={`px-2 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${color}`}>
//                         {icon} {label}
//                     </span>
//                     <span className="font-mono text-sm text-orange-700 dark:text-accent-300 break-all">{change.field}</span>
//                 </div>
//             </div>

//             <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
//                 <div>
//                     <p className="font-semibold text-gray-600 dark:text-ink-300 mb-1">पुरानी वैल्यू:</p>
//                     {formatValue(change.old_value)}
//                 </div>
//                 <div>
//                     <p className="font-semibold text-gray-600 dark:text-ink-300 mb-1">नई वैल्यू:</p>
//                     {formatValue(change.new_value)}
//                 </div>
//             </div>
//         </div>
//     );
// };

// /**
//  * Renders a single log entry (the main component in the list).
//  */
// const HistoryLogEntry = ({ log }) => {
//     const [isChangesOpen, setIsChangesOpen] = useState(false);

//     return (
//         <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1}}
//             exit={{ opacity: 0, height: 0 }}
//             transition={{ duration: 0.4 }}
//             className="bg-white dark:bg-ink-900 border-l-8 border-orange-500 rounded-xl shadow-lg p-6 space-y-4"
//         >
//             <div className="flex justify-between items-start">
//                 {/* Left Side: Editor Info & Timestamp */}
//                 <div className="flex flex-col space-y-1">
//                     <div className="flex items-center gap-2 text-xl font-bold text-orange-700 dark:text-accent-300">
//                         <Calendar className="w-5 h-5" />
//                         {new Date(log.createdAt).toLocaleString('en-IN', {
//                             year: 'numeric', month: 'short', day: 'numeric',
//                             hour: '2-digit', minute: '2-digit', hour12: true
//                         })}
//                     </div>
//                     <div className="text-gray-600 dark:text-ink-300 text-sm flex items-center gap-2">
//                         <Briefcase className="w-4 h-4" />
//                         <span className="font-semibold">{log.editor_details?.name || 'अज्ञात'}</span> 
//                         ({log.editor_details?.pno || 'N/A'})
//                     </div>
//                 </div>

//                 {/* Right Side: Action Button & Count */}
//                 <div className="flex flex-col items-end gap-2">
//                     <div className="px-3 py-1 bg-gray-200 dark:bg-ink-700 text-gray-800 dark:text-ink-100 rounded-full font-semibold text-sm flex items-center gap-1">
//                         <GitBranch className="w-4 h-4" />
//                         {log.changes.length} परिवर्तन
//                     </div>
//                     <motion.button
//                         onClick={() => setIsChangesOpen(!isChangesOpen)}
//                         className="px-4 py-2 bg-orange-100 dark:bg-accent-900/30 text-orange-600 dark:text-accent-400 rounded-lg font-medium hover:bg-orange-200 transition duration-150 flex items-center gap-1 text-sm"
//                         whileHover={{ scale: 1.03 }}
//                         whileTap={{ scale: 0.97 }}
//                     >
//                         <Eye className="w-4 h-4" />
//                         {isChangesOpen ? 'विवरण छुपाएं' : 'विवरण देखें'}
//                     </motion.button>
//                 </div>
//             </div>
            
//             <AnimatePresence>
//                 {isChangesOpen && (
//                     <motion.div
//                         initial={{ opacity: 0, height: 0 }}
//                         animate={{ opacity: 1, height: 'auto' }}
//                         exit={{ opacity: 0, height: 0 }}
//                         transition={{ duration: 0.3 }}
//                         className="overflow-hidden pt-4 mt-4 border-t border-gray-200 dark:border-ink-800 bg-gray-50 dark:bg-ink-950 rounded-lg p-4"
//                     >
//                         {/* Editor Live Image */}
//                         {log.editor_details?.live_image_url && (
//                             <div className='mb-4 flex flex-col items-center'>
//                                 <p className='text-sm font-semibold text-gray-600 dark:text-ink-300 mb-2'>संपादक की लाइव फोटो:</p>
//                                 <img 
//                                     src={log.editor_details.live_image_url} 
//                                     alt="Editor Live Capture" 
//                                     className="w-24 h-24 object-cover rounded-full border-4 border-red-500 shadow-md"
//                                 />
//                             </div>
//                         )}
                        
//                         <h4 className='text-lg font-bold text-gray-700 dark:text-ink-200 mb-3 border-b pb-2'>किए गए परिवर्तन:</h4>
//                         <div className="space-y-2">
//                             {log.changes.map((change, index) => (
//                                 <ChangeDetail key={index} change={change} />
//                             ))}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//         </motion.div>
//     );
// };

// // --- Main Page Component ---

// const DossierHistoryPage = () => {
//     const { id } = useParams(); // Dossier ID
//     const navigate = useNavigate();
//     const [history, setHistory] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [totalPages, setTotalPages] = useState(1);
//     const limit = 10; // Fixed items per page

//     const fetchHistory = useCallback(async (page) => {
//         setIsLoading(true);
//         try {
//             const response = await api.get(`/dossier/history/${id}?page=${page}&limit=${limit}`);
//             const { data, totalPages: fetchedTotalPages, page: fetchedPage } = response.data;
            
//             setHistory(data);
//             setTotalPages(fetchedTotalPages);
//             setCurrentPage(fetchedPage);
            
//             if (fetchedPage > fetchedTotalPages && fetchedTotalPages > 0) {
//                 // Adjust if the current page is now empty due to a deletion
//                 setCurrentPage(fetchedTotalPages);
//                 fetchHistory(fetchedTotalPages); 
//             }
//         } catch (err) {
//             console.error("Fetch History Error:", err);
//             toast.error(err.response?.data?.message || 'इतिहास लोड करने में विफल।');
//             // Navigate back or show error state
//         } finally {
//             setIsLoading(false);
//         }
//     }, [id]);

//     useEffect(() => {
//         fetchHistory(currentPage);
//     }, [fetchHistory, currentPage]);
    
//     // Handler for pagination button click
//     const handlePageChange = (newPage) => {
//         if (newPage >= 1 && newPage <= totalPages) {
//             setCurrentPage(newPage);
//         }
//     };

//     if (isLoading) {
//         return (
//             <div className="flex justify-center items-center min-h-screen bg-orange-50 dark:bg-ink-950">
//                 <motion.div
//                     // animate={{ rotate: 360 }}
//                     transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
//                 >
//                     <Loader2 className="w-12 h-12 text-orange-600 dark:text-accent-400" />
//                 </motion.div>
//                 <p className="ml-4 text-xl font-medium text-orange-700 dark:text-accent-300">डोजियर इतिहास लोड हो रहा है...</p>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-paper-50 p-4 dark:bg-ink-950 sm:p-8">
//             <motion.div
//                 className="max-w-6xl mx-auto bg-white dark:bg-ink-900 shadow-2xl rounded-3xl p-6 sm:p-10 border-t-8 border-orange-600"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 transition={{ duration: 0.6 }}
//             >
//                 {/* Header */}
//                 <header className="mb-10 pb-4 border-b border-orange-200 dark:border-ink-800">
//                     <div className="flex justify-between items-center">
//                         <SectionTitle title="डोजियर संपादन इतिहास" Icon={BookOpen} />
//                         <motion.button
//                             onClick={() => navigate(-1)} // Go back
//                             className="px-4 py-2 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600 transition duration-150 shadow-md flex items-center gap-2"
//                             whileHover={{ scale: 1.05 }}
//                             whileTap={{ scale: 0.95 }}
//                         >
//                             <ChevronLeft className="w-5 h-5" /> वापस जाएं
//                         </motion.button>
//                     </div>
//                     <p className="text-gray-600 dark:text-ink-300 text-lg mt-2">
//                         डोजियर ID: <span className="font-mono bg-orange-100 dark:bg-accent-900/30 px-2 py-0.5 rounded text-orange-800 dark:text-accent-300 text-sm">{id}</span>
//                     </p>
//                 </header>

//                 {/* History List */}
//                 {history.length === 0 ? (
//                     <div className="p-10 text-center bg-orange-50 dark:bg-ink-950 border-2 border-dashed border-orange-300 dark:border-accent-900/40 rounded-xl">
//                         <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
//                         <p className="text-xl font-semibold text-orange-700 dark:text-accent-300">इस डोजियर के लिए कोई संपादन इतिहास नहीं मिला।</p>
//                     </div>
//                 ) : (
//                     <div className="space-y-6">
//                         {history.map((log) => (
//                             <HistoryLogEntry key={log._id} log={log} />
//                         ))}
//                     </div>
//                 )}

//                 {/* Pagination */}
//                 <PaginationControls 
//                     currentPage={currentPage}
//                     totalPages={totalPages}
//                     onPageChange={handlePageChange}
//                 />

//             </motion.div>
//         </div>
//     );
// };

// export default DossierHistoryPage;


import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Clock, Loader2, BookOpen, ChevronLeft, ChevronRight, AlertTriangle, User,Plus, Phone, Briefcase, FileText, Calendar, GitBranch, X, Check, Eye
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../utils/api.js'; 

// --- Utility Components ---

/**
 * Renders a standard section title.
 */
const SectionTitle = ({ title, Icon }) => (
    <h2 className="text-3xl font-extrabold text-orange-800 dark:text-accent-300 mb-6 flex items-center gap-3 border-b-2 border-orange-300 dark:border-accent-900/40 pb-3">
        <Icon className="w-7 h-7 text-orange-600 dark:text-accent-400" /> {title}
    </h2>
);

/**
 * Renders the pagination controls.
 */
const PaginationControls = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-center items-center space-x-4 mt-8">
            <motion.button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-3 bg-orange-500 text-white rounded-lg disabled:bg-gray-300 hover:bg-orange-600 transition duration-150 shadow-md flex items-center gap-1"
                whileHover={currentPage !== 1 ? { scale: 1.05 } : {}}
                whileTap={currentPage !== 1 ? { scale: 0.95 } : {}}
            >
                <ChevronLeft className="w-5 h-5" /> पिछला
            </motion.button>
            <span className="text-lg font-semibold text-gray-700 dark:text-ink-200">
                पेज {currentPage} / {totalPages}
            </span>
            <motion.button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-3 bg-orange-500 text-white rounded-lg disabled:bg-gray-300 hover:bg-orange-600 transition duration-150 shadow-md flex items-center gap-1"
                whileHover={currentPage !== totalPages ? { scale: 1.05 } : {}}
                whileTap={currentPage !== totalPages ? { scale: 0.95 } : {}}
            >
                अगला <ChevronRight className="w-5 h-5" />
            </motion.button>
        </div>
    );
};

// --- History Item Components ---

/**
 * Maps schema field names to Hindi labels
 */
const fieldNameMapping = {
    // Basic Info
    'criminalBasicInfo.serialNumber': 'क्रमांक संख्या',
    'criminalBasicInfo.fatherOrHusbandName': 'पिता/पति का नाम',
    'criminalBasicInfo.newMobile': 'नया मोबाइल',
    'criminalBasicInfo.oldMobile': 'पुराना मोबाइल',
    
    // Permanent Address
    'permanentAddress.village_area_thana': 'गांव/क्षेत्र/थाना',
    'permanentAddress.district': 'जिला',
    'permanentAddress.state': 'राज्य',
    'permanentAddress.lat_long': 'अक्षांश/देशांतर',
    
    // Other Documents
    'otherDocuments.emailId': 'ईमेल आईडी',
    'otherDocuments.twitterId': 'ट्विटर आईडी',
    'otherDocuments.creditDebitCard': 'क्रेडिट/डेबिट कार्ड',
    'otherDocuments.rationCard': 'राशन कार्ड',
    'otherDocuments.adharCard': 'आधार कार्ड',
    'otherDocuments.passportNo': 'पासपोर्ट नंबर',
    'otherDocuments.accountNumber': 'खाता संख्या',
    'otherDocuments.dlNumber': 'ड्राइविंग लाइसेंस',
    'otherDocuments.panNumber': 'पैन नंबर',
    'otherDocuments.voterCard': 'वोटर आईडी',
    'otherDocuments.facebookId': 'फेसबुक आईडी',
    'otherDocuments.armLicence': 'शस्त्र लाइसेंस',
    'otherDocuments.instagramId': 'इंस्टाग्राम आईडी',
    'otherDocuments.otherId': 'अन्य आईडी',
    
    // Economic Status
    'economicStatus.incomeSourceDetail': 'आय स्रोत विवरण',
    'economicStatus.currentStatusDetail': 'वर्तमान स्थिति विवरण',
    
    // Relatives fields
    'relation': 'रिश्ता',
    'name': 'नाम',
    'fatherOrHusbandName_Mobile': 'पिता/पति का नाम और मोबाइल',
    'address': 'पता',
    'latLong': 'अक्षांश/देशांतर',
    
    // Vehicle fields
    'vehicleType': 'वाहन प्रकार',
    'registrationNumber': 'पंजीकरण संख्या',
    'companyName': 'कंपनी का नाम',
    'color': 'रंग',
    'other': 'अन्य',
    
    // Jail Punishment fields
    'punishmentType': 'सजा का प्रकार',
    'caseNumber': 'मामला संख्या',
    'thanaDistrict': 'थाना/जिला',
    'crimeDetail': 'अपराध विवरण',
    'crimeSection': 'अपराध धारा',
    'punishmentDuration': 'सजा की अवधि',
    
    // Co-Accused fields
    'coAccusedName_Mobile': 'सह-अभियुक्त नाम और मोबाइल',
    'fatherName_Mobile': 'पिता का नाम और मोबाइल',
    
    // Guarantor fields
    'guarantorName_Mobile': 'जमानतदार नाम और मोबाइल',
    
    // Advocate fields
    'advocateName_Mobile': 'अधिवक्ता नाम और मोबाइल',
    
    // Criminal History fields
    'thana': 'थाना',
    'district': 'जिला',
    'section': 'धारा',
    'crimeType': 'अपराध प्रकार',
    
    // Last 10 years activity fields
    'residencePlace': 'निवास स्थान',
    'workDone': 'किया गया कार्य',
    'companyOrPersonName': 'कंपनी/व्यक्ति का नाम',
    'workplaceAddress': 'कार्यस्थल का पता',
};

/**
 * Converts schema field path to Hindi label
 */
const getHindiFieldName = (field) => {
    // Direct mapping check
    if (fieldNameMapping[field]) {
        return fieldNameMapping[field];
    }
    
    // Handle array notation like "relatives[0].relation"
    const arrayMatch = field.match(/^(\w+)\[(\d+)\]\.?(\w+)?$/);
    if (arrayMatch) {
        const [, arrayName, index, subField] = arrayMatch;
        const sectionNames = {
            'relatives': 'सगे संबंधी',
            'vehicleDetails': 'वाहन विवरण',
            'jailPunishments': 'जेल/सजा विवरण',
            'coAccusedDetails': 'सह-अभियुक्त',
            'guarantors': 'जमानतदार',
            'advocates': 'अधिवक्ता',
            'criminalHistory': 'आपराधिक इतिहास',
            'last10YearsActivities': 'पिछले 10 वर्ष का विवरण',
        };
        
        if (subField) {
            const hindiField = fieldNameMapping[subField] || subField;
            return `${sectionNames[arrayName] || arrayName} [${parseInt(index) + 1}] - ${hindiField}`;
        } else {
            return `${sectionNames[arrayName] || arrayName} [${parseInt(index) + 1}]`;
        }
    }
    
    // Handle array without subfield like "vehicleDetails[0]"
    const arrayOnlyMatch = field.match(/^(\w+)\[(\d+)\]$/);
    if (arrayOnlyMatch) {
        const [, arrayName, index] = arrayOnlyMatch;
        const sectionNames = {
            'relatives': 'सगे संबंधी',
            'vehicleDetails': 'वाहन विवरण',
            'jailPunishments': 'जेल/सजा विवरण',
            'coAccusedDetails': 'सह-अभियुक्त',
            'guarantors': 'जमानतदार',
            'advocates': 'अधिवक्ता',
            'criminalHistory': 'आपराधिक इतिहास',
            'last10YearsActivities': 'पिछले 10 वर्ष का विवरण',
        };
        return `${sectionNames[arrayName] || arrayName} [${parseInt(index) + 1}]`;
    }
    
    // Return as-is if no mapping found
    return field;
};

/**
 * Utility to format mixed values for display
 */
const formatValue = (value) => {
    if (value === undefined || value === null) {
        return <span className="text-gray-400 dark:text-ink-500 italic">N/A</span>;
    }
    
    if (typeof value === 'object' && !Array.isArray(value)) {
        // Check if object is empty or all values are empty strings
        const hasContent = Object.values(value).some(v => v !== '' && v !== null && v !== undefined);
        
        if (!hasContent) {
            return <span className="text-gray-400 dark:text-ink-500 italic">कोई डेटा नहीं</span>;
        }
        
        // Display object properties in a clean card format
        return (
            <div className="bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-lg p-3 space-y-2">
                {Object.entries(value).map(([key, val]) => {
                    // Skip empty values
                    if (val === '' || val === null || val === undefined) return null;
                    
                    const hindiKey = fieldNameMapping[key] || key;
                    return (
                        <div key={key} className="flex flex-col sm:flex-row sm:items-start border-b border-gray-100 pb-2 last:border-b-0 last:pb-0">
                            <span className="font-semibold text-gray-700 dark:text-ink-200 text-xs sm:w-1/3 mb-1 sm:mb-0">
                                {hindiKey}:
                            </span>
                            <span className="text-gray-900 dark:text-ink-50 text-sm sm:w-2/3 break-all">
                                {String(val)}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    }
    
    if (Array.isArray(value)) {
        return (
            <div className="bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-lg p-3">
                <span className="text-gray-700 dark:text-ink-200 text-sm">{JSON.stringify(value, null, 2)}</span>
            </div>
        );
    }
    
    // For strings, check if empty
    if (String(value).trim() === '') {
        return <span className="text-gray-400 dark:text-ink-500 italic">खाली</span>;
    }
    
    return <span className="text-gray-900 dark:text-ink-50 text-sm break-all">{String(value)}</span>;
};

/**
 * Maps action type to display style
 */
const actionMap = {
    'EDIT': { icon: <Check className="w-4 h-4 text-green-600" />, color: 'bg-green-100 text-green-800', label: 'संपादित' },
    'ADD': { icon: <Plus className="w-4 h-4 text-blue-600" />, color: 'bg-blue-100 text-blue-800', label: 'जोड़ा गया' },
    'DELETE': { icon: <X className="w-4 h-4 text-red-600" />, color: 'bg-red-100 text-red-800', label: 'हटाया गया' },
};

/**
 * Renders a single change detail in the list.
 */
const ChangeDetail = ({ change }) => {
    const { icon, color, label } = actionMap[change.action] || {};
    const hindiFieldName = getHindiFieldName(change.field);

    return (
        <div className="border border-gray-200 dark:border-ink-800 rounded-lg p-4 mb-3 bg-white dark:bg-ink-900 shadow-sm hover:shadow-md transition-shadow">
            {/* Header with action badge and field name */}
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                <span className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${color}`}>
                    {icon} {label}
                </span>
                <span className="font-bold text-base text-orange-700 dark:text-accent-300 break-all">{hindiFieldName}</span>
            </div>

            {/* Old and New Values in a cleaner grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Old Value */}
                <div className="bg-red-50 dark:bg-danger-500/10 rounded-lg p-3 border-l-4 border-red-400">
                    <p className="font-bold text-red-700 mb-2 flex items-center gap-1 text-sm">
                        <X className="w-4 h-4" /> पुरानी वैल्यू
                    </p>
                    <div className="text-sm">
                        {formatValue(change.old_value)}
                    </div>
                </div>
                
                {/* New Value */}
                <div className="bg-green-50 dark:bg-success-500/10 rounded-lg p-3 border-l-4 border-green-400">
                    <p className="font-bold text-green-700 mb-2 flex items-center gap-1 text-sm">
                        <Check className="w-4 h-4" /> नई वैल्यू
                    </p>
                    <div className="text-sm">
                        {formatValue(change.new_value)}
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Renders a single log entry (the main component in the list).
 */
const HistoryLogEntry = ({ log }) => {
    const [isChangesOpen, setIsChangesOpen] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1}}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white dark:bg-ink-900 border-l-8 border-orange-500 rounded-xl shadow-lg p-6 space-y-4"
        >
            <div className="flex justify-between items-start">
                {/* Left Side: Editor Info & Timestamp */}
                <div className="flex flex-col space-y-1">
                    <div className="flex items-center gap-2 text-xl font-bold text-orange-700 dark:text-accent-300">
                        <Calendar className="w-5 h-5" />
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                            year: 'numeric', month: 'short', day: 'numeric',
                            hour: '2-digit', minute: '2-digit', hour12: true
                        })}
                    </div>
                    <div className="text-gray-600 dark:text-ink-300 text-sm flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        <span className="font-semibold">{log.editor_details?.name || 'अज्ञात'}</span> 
                        ({log.editor_details?.pno || 'N/A'})
                    </div>
                </div>

                {/* Right Side: Action Button & Count */}
                <div className="flex flex-col items-end gap-2">
                    <div className="px-3 py-1 bg-gray-200 dark:bg-ink-700 text-gray-800 dark:text-ink-100 rounded-full font-semibold text-sm flex items-center gap-1">
                        <GitBranch className="w-4 h-4" />
                        {log.changes.length} परिवर्तन
                    </div>
                    <motion.button
                        onClick={() => setIsChangesOpen(!isChangesOpen)}
                        className="px-4 py-2 bg-orange-100 dark:bg-accent-900/30 text-orange-600 dark:text-accent-400 rounded-lg font-medium hover:bg-orange-200 transition duration-150 flex items-center gap-1 text-sm"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                    >
                        <Eye className="w-4 h-4" />
                        {isChangesOpen ? 'विवरण छुपाएं' : 'विवरण देखें'}
                    </motion.button>
                </div>
            </div>
            
            <AnimatePresence>
                {isChangesOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden pt-4 mt-4 border-t border-gray-200 dark:border-ink-800 bg-gray-50 dark:bg-ink-950 rounded-lg p-4"
                    >
                        {/* Editor Live Image */}
                        {log.editor_details?.live_image_url && (
                            <div className='mb-4 flex flex-col items-center'>
                                <p className='text-sm font-semibold text-gray-600 dark:text-ink-300 mb-2'>संपादक की लाइव फोटो:</p>
                                <img 
                                    src={log.editor_details.live_image_url} 
                                    alt="Editor Live Capture" 
                                    className="w-24 h-24 object-cover rounded-full border-4 border-red-500 shadow-md"
                                />
                            </div>
                        )}
                        
                        <h4 className='text-lg font-bold text-gray-700 dark:text-ink-200 mb-3 border-b pb-2'>किए गए परिवर्तन:</h4>
                        <div className="space-y-2">
                            {log.changes.map((change, index) => (
                                <ChangeDetail key={index} change={change} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// --- Main Page Component ---

const DossierHistoryPage = () => {
    const { id } = useParams(); // Dossier ID
    const navigate = useNavigate();
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10; // Fixed items per page

    const fetchHistory = useCallback(async (page) => {
        setIsLoading(true);
        try {
            const response = await api.get(`/dossier/history/${id}?page=${page}&limit=${limit}`);
            const { data, totalPages: fetchedTotalPages, page: fetchedPage } = response.data;
            
            setHistory(data);
            setTotalPages(fetchedTotalPages);
            setCurrentPage(fetchedPage);
            
            if (fetchedPage > fetchedTotalPages && fetchedTotalPages > 0) {
                // Adjust if the current page is now empty due to a deletion
                setCurrentPage(fetchedTotalPages);
                fetchHistory(fetchedTotalPages); 
            }
        } catch (err) {
            console.error("Fetch History Error:", err);
            toast.error(err.response?.data?.message || 'इतिहास लोड करने में विफल।');
            // Navigate back or show error state
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchHistory(currentPage);
    }, [fetchHistory, currentPage]);
    
    // Handler for pagination button click
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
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
                <p className="ml-4 text-xl font-medium text-orange-700 dark:text-accent-300">डोजियर इतिहास लोड हो रहा है...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper-50 p-4 dark:bg-ink-950 sm:p-8">
            <motion.div
                className="max-w-6xl mx-auto bg-white dark:bg-ink-900 shadow-2xl rounded-3xl p-6 sm:p-10 border-t-8 border-orange-600"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
            >
                {/* Header */}
                <header className="mb-10 pb-4 border-b border-orange-200 dark:border-ink-800">
                    <div className="flex justify-between items-center">
                        <SectionTitle title="डोजियर संपादन इतिहास" Icon={BookOpen} />
                        <motion.button
                            onClick={() => navigate(-1)} // Go back
                            className="px-4 py-2 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600 transition duration-150 shadow-md flex items-center gap-2"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <ChevronLeft className="w-5 h-5" /> वापस जाएं
                        </motion.button>
                    </div>
                    {/* <p className="text-gray-600 dark:text-ink-300 text-lg mt-2">
                        डोजियर ID: <span className="font-mono bg-orange-100 dark:bg-accent-900/30 px-2 py-0.5 rounded text-orange-800 dark:text-accent-300 text-sm">{id}</span>
                    </p> */}
                </header>

                {/* History List */}
                {history.length === 0 ? (
                    <div className="p-10 text-center bg-orange-50 dark:bg-ink-950 border-2 border-dashed border-orange-300 dark:border-accent-900/40 rounded-xl">
                        <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
                        <p className="text-xl font-semibold text-orange-700 dark:text-accent-300">इस डोजियर के लिए कोई संपादन इतिहास नहीं मिला।</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {history.map((log) => (
                            <HistoryLogEntry key={log._id} log={log} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                <PaginationControls 
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />

            </motion.div>
        </div>
    );
};

export default DossierHistoryPage;



