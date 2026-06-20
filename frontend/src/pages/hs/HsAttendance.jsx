
// import React, { useEffect, useState, useCallback } from "react";
// import {
//   Search,
//   Calendar,
//   Users,
//   CheckCircle,
//   XCircle,
//   ChevronLeft,
//   ChevronRight,
//   Loader2,
//   Download,
//   MapPin,
//   Image as ImageIcon
// } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { api } from "../../utils/api"; // Ensure this is correctly configured
// import { useParams } from "react-router-dom";

// // --- Utility Components ---

// /**
//  * Renders a customizable status badge.
//  */
// const StatusBadge = ({ status, label1, label2, isLocation = false }) => {
//   const Icon = isLocation ? MapPin : (status ? CheckCircle : XCircle);
//   const colorClass = status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700";
//   const iconClass = status ? "text-green-600" : "text-red-600";
//   const label = status ? label1 : label2;

//   return (
//     <div className="flex items-center gap-2">
//       <Icon size={16} className={iconClass} />
//       <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colorClass}`}>
//         {label}
//       </span>
//     </div>
//   );
// };

// /**
//  * Renders the image preview modal with subtle animations.
//  */
// const ImagePreviewModal = ({ src, onClose }) => (
//   <AnimatePresence>
//     {src && (
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 p-4"
//         onClick={onClose}
//       >
//         <motion.div
//           initial={{ scale: 0.9 }}
//           animate={{ scale: 1 }}
//           exit={{ scale: 0.9 }}
//           transition={{ duration: 0.2 }}
//           className="relative max-w-4xl w-full"
//         >
//           <motion.button
//             onClick={onClose}
//             className="absolute -top-12 right-0 text-white p-2 rounded-full hover:bg-white hover:text-orange-500 transition-colors"
//             whileHover={{ scale: 1.1 }}
//             whileTap={{ scale: 0.9 }}
//           >
//             <XCircle className="w-8 h-8" />
//           </motion.button>
//           <img
//             src={src}
//             className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl border-4 border-white"
//             alt="preview"
//             onClick={(e) => e.stopPropagation()} // Prevent click from closing modal
//           />
//         </motion.div>
//       </motion.div>
//     )}
//   </AnimatePresence>
// );

// // --- Main Component ---

// export default function HsAttendance() {
//   const { id } = useParams()
//   const [records, setRecords] = useState([]);
//   const [previewImage, setPreviewImage] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [pagination, setPagination] = useState({
//     page: 1,
//     limit: 10, // Adjusted for cleaner table view
//     total: 0,
//     totalPages: 0
//   });

//   const fetchAttendance = useCallback(async (page) => {
//     setLoading(true);
//     try {
//       const res = await api.get(`/attendance/hs-attendance/${id}?page=${page}&limit=${pagination.limit}`);

//       setRecords(res.data.data || []);
//       setPagination({
//         page: res.data.page,
//         limit: res.data.limit,
//         total: res.data.total,
//         totalPages: res.data.totalPages
//       });
//     } catch (error) {
//       console.error("Fetch Error:", error);
//       // Using a simple toast notification for professional feel
//       // Requires 'react-hot-toast' to be configured
//       // toast.error("Failed to fetch attendance records."); 
//     }
//     setLoading(false);
//   }, [pagination.limit]);

//   useEffect(() => {
//     // Initial load or pagination change
//     fetchAttendance(pagination.page);
//   }, [fetchAttendance, pagination.page]);


//   const handlePageChange = (newPage) => {
//     if (newPage >= 1 && newPage <= pagination.totalPages && newPage !== pagination.page) {
//       setPagination(prev => ({ ...prev, page: newPage }));
//     }
//   };

//   // Calculate stats from current page records for the stats bar
//   const presentCount = records.filter(r => r.hs_present).length;
//   const inRangeCount = records.filter(r => r.status).length;
//   const recordsOnPage = records.length;


//   return (
//     <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-7xl mx-auto">

//         {/* Header */}
//         <header className="text-center mb-10">
//           <div className="flex items-center justify-center gap-3 mb-3">
//             <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
//               <Users className="text-white" size={24} />
//             </div>
//             <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-ink-50">
//               Attendance <span className="text-orange-600 dark:text-accent-400">Overview</span>
//             </h1>
//           </div>
//           {/* <p className="text-lg text-gray-500 dark:text-ink-400">View and manage all officer attendance records.</p> */}
//         </header>

//         {/* Main Card with Slide-in Animation */}
//         <motion.div
//           className="bg-white dark:bg-ink-900 shadow-2xl rounded-3xl overflow-hidden border-t-4 border-orange-600"
//           initial={{ opacity: 0, y: 30 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//         >



//           {/* Table Section */}
//           <div className="p-6">
//             {loading ? (
//               <div className="flex flex-col items-center justify-center py-20">
//                 <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
//                 <p className="text-gray-500 dark:text-ink-400 font-semibold">Loading attendance records...</p>
//               </div>
//             ) : records.length === 0 ? (
//               <div className="flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-ink-950 rounded-xl border-2 border-dashed border-gray-300 dark:border-ink-700">
//                 <Users className="text-gray-400 dark:text-ink-500 mb-4" size={64} />
//                 <p className="text-gray-600 dark:text-ink-300 font-semibold text-xl">No Attendance Records Found</p>
//                 <p className="text-gray-400 dark:text-ink-500 text-sm mt-2">Try adjusting your search criteria or refreshing the page.</p>
//               </div>
//             ) : (
//               <>
//                 {/* Desktop Table View */}
//                 <div className="hidden lg:block overflow-hidden rounded-2xl border border-gray-200 dark:border-ink-800 shadow-md">
//                   <div className="overflow-x-auto">
//                     <table className="w-full">
//                       <thead className="bg-orange-100 dark:bg-accent-900/30 text-gray-700 dark:text-ink-200 border-b border-orange-200 dark:border-ink-800">
//                         <tr>
//                           <th className="px-6 py-4 text-left font-bold">Officer Details</th>
//                           <th className="px-6 py-4 text-left font-bold">HS No.</th>
//                           <th className="px-6 py-4 text-left font-bold">HS Status</th>
//                           <th className="px-6 py-4 text-center font-bold">Location</th>
//                           <th className="px-6 py-4 text-center font-bold">Images</th>
//                           <th className="px-6 py-4 text-left font-bold">Date & Time</th>
//                         </tr>
//                       </thead>

//                       <tbody className="bg-white dark:bg-ink-900 divide-y divide-gray-100">
//                         {records.map((item) => (
//                           <motion.tr
//                             key={item._id}
//                             className="hover:bg-orange-50 transition-colors"
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             transition={{ duration: 0.3 }}
//                           >
//                             <td className="px-6 py-4 whitespace-nowrap">
//                               <div>
//                                 <p className="font-semibold text-gray-800 dark:text-ink-100">{item.name}</p>
//                                 <p className="text-sm text-gray-500 dark:text-ink-400">P No: {item.pno}</p>
//                               </div>
//                             </td>

//                             <td className="px-6 py-4 whitespace-nowrap">
//                               <span className="px-3 py-1 bg-orange-100 dark:bg-accent-900/30 text-orange-700 dark:text-accent-300 rounded-full text-sm font-semibold">
//                                 {item.hs_no}
//                               </span>
//                             </td>

//                             <td className="px-6 py-4 whitespace-nowrap">
//                               <StatusBadge
//                                 status={item.hs_present}
//                                 label1="Present"
//                                 label2="Not Present"
//                               />
//                             </td>

//                             <td className="px-6 flex flex-col text-xs items-center justify-center gap-2 py-4 whitespace-nowrap">
//                               <MapPin size={18} className="text-orange-400 " />
//                               {`${item.lat},${item.long}`}
//                             </td>

//                             <td className="px-6 py-4">
//                               <div className="flex gap-3 justify-center">
//                                 {item.officer_img_url && (
//                                   <div className="relative group">
//                                     <img
//                                       src={item.officer_img_url}
//                                       onClick={() => setPreviewImage(item.officer_img_url)}
//                                       className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40 hover:border-orange-500 transition-all shadow-md"
//                                       alt="officer"
//                                     />
//                                     <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Officer Image</span>
//                                   </div>
//                                 )}
//                                 {item.hs_img_url && (
//                                   <div className="relative group">
//                                     <img
//                                       src={item.hs_img_url}
//                                       onClick={() => setPreviewImage(item.hs_img_url)}
//                                       className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-green-300 hover:border-green-500 transition-all shadow-md"
//                                       alt="hs"
//                                     />
//                                     <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">HS Image</span>
//                                   </div>
//                                 )}
//                                 {!item.officer_img_url && !item.hs_img_url && (
//                                   <ImageIcon size={24} className="text-gray-300" />
//                                 )}
//                               </div>
//                             </td>

//                             <td className="px-6 py-4 whitespace-nowrap">
//                               <div className="flex items-center gap-2 text-gray-600 dark:text-ink-300">
//                                 <Calendar size={14} className="text-orange-500" />
//                                 <div>
//                                   <p className="text-sm font-medium">{new Date(item.createdAt).toLocaleDateString()}</p>
//                                   <p className="text-xs text-gray-500 dark:text-ink-400">{new Date(item.createdAt).toLocaleTimeString()}</p>
//                                 </div>
//                               </div>
//                             </td>
//                           </motion.tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>

//                 {/* Mobile Card View */}
//                 <div className="lg:hidden space-y-4">
//                   {records.map((item) => (
//                     <motion.div
//                       key={item._id}
//                       className="bg-white dark:bg-ink-900 rounded-2xl p-5 border border-orange-200 dark:border-ink-800 shadow-md"
//                       initial={{ opacity: 0, x: -10 }}
//                       animate={{ opacity: 1, x: 0 }}
//                       transition={{ duration: 0.3 }}
//                     >
//                       <div className="flex items-start justify-between border-b pb-3 mb-3 border-orange-100 dark:border-ink-800">
//                         <h3 className="font-bold text-gray-800 dark:text-ink-100 text-lg">{item.name}</h3>
//                         <span className="px-2 py-1 bg-orange-100 dark:bg-accent-900/30 text-orange-700 dark:text-accent-300 rounded-lg text-xs font-semibold">
//                           {item.hs_no}
//                         </span>
//                       </div>

//                       <div className="space-y-3 mb-4">
//                         <p className="text-sm text-gray-500 dark:text-ink-400">P No: <span className="font-medium text-gray-700 dark:text-ink-200">{item.pno}</span></p>
//                         <div className="flex justify-between items-center">
//                           <span className="text-sm text-gray-600 dark:text-ink-300">HS Status:</span>
//                           <StatusBadge status={item.hs_present} label1="Present" label2="Not Present" />
//                         </div>
//                         <div className="flex justify-between items-center text-xs">
//                           <span className="text-sm text-gray-600 dark:text-ink-300">Location:</span>
//                           {`${item.lat},${item.long}`}
//                         </div>
//                       </div>

//                       {/* Images & Date */}
//                       <div className="flex justify-between items-center pt-3 border-t border-orange-100 dark:border-ink-800">
//                         <div className="flex gap-2">
//                           {item.officer_img_url && (
//                             <img
//                               src={item.officer_img_url}
//                               onClick={() => setPreviewImage(item.officer_img_url)}
//                               className="w-10 h-10 rounded-full object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40 shadow-sm"
//                               alt="officer"
//                             />
//                           )}
//                           {item.hs_img_url && (
//                             <img
//                               src={item.hs_img_url}
//                               onClick={() => setPreviewImage(item.hs_img_url)}
//                               className="w-10 h-10 rounded-full object-cover cursor-pointer border-2 border-green-300 shadow-sm"
//                               alt="hs"
//                             />
//                           )}
//                         </div>
//                         <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-ink-400">
//                           <Calendar size={12} className="text-orange-500" />
//                           <span>{new Date(item.createdAt).toLocaleDateString()}</span>
//                         </div>
//                       </div>
//                     </motion.div>
//                   ))}
//                 </div>

//                 {/* Pagination Controls */}
//                 {pagination.totalPages > 1 && (
//                   <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-ink-800">
//                     <p className="text-sm text-gray-600 dark:text-ink-300">
//                       Showing <span className="font-semibold text-orange-600 dark:text-accent-400">{((pagination.page - 1) * pagination.limit) + 1}</span> to{" "}
//                       <span className="font-semibold text-orange-600 dark:text-accent-400">
//                         {Math.min(pagination.page * pagination.limit, pagination.total)}
//                       </span>{" "}
//                       of <span className="font-semibold text-orange-600 dark:text-accent-400">{pagination.total}</span> records
//                     </p>

//                     <div className="flex items-center gap-2">
//                       <motion.button
//                         onClick={() => handlePageChange(pagination.page - 1)}
//                         disabled={pagination.page === 1}
//                         className="p-2 rounded-xl border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
//                         whileHover={pagination.page !== 1 ? { scale: 1.05 } : {}}
//                         whileTap={pagination.page !== 1 ? { scale: 0.95 } : {}}
//                       >
//                         <ChevronLeft size={20} className="text-gray-600 dark:text-ink-300" />
//                       </motion.button>

//                       {/* Page Numbers Logic (Simplified for brevity) */}
//                       <div className="flex gap-2">
//                         {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
//                           .filter(pageNum =>
//                             pageNum === 1 ||
//                             pageNum === pagination.totalPages ||
//                             (pageNum >= pagination.page - 1 && pageNum <= pagination.page + 1)
//                           )
//                           .map(pageNum => (
//                             <motion.button
//                               key={pageNum}
//                               onClick={() => handlePageChange(pageNum)}
//                               className={`w-10 h-10 rounded-xl font-semibold transition-all ${pagination.page === pageNum
//                                 ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
//                                 : "border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 text-gray-600 dark:text-ink-300"
//                                 }`}
//                               whileHover={pagination.page !== pageNum ? { scale: 1.05 } : {}}
//                               whileTap={pagination.page !== pageNum ? { scale: 0.95 } : {}}
//                             >
//                               {pageNum}
//                             </motion.button>
//                           ))
//                         }
//                       </div>

//                       <motion.button
//                         onClick={() => handlePageChange(pagination.page + 1)}
//                         disabled={pagination.page === pagination.totalPages}
//                         className="p-2 rounded-xl border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
//                         whileHover={pagination.page !== pagination.totalPages ? { scale: 1.05 } : {}}
//                         whileTap={pagination.page !== pagination.totalPages ? { scale: 0.95 } : {}}
//                       >
//                         <ChevronRight size={20} className="text-gray-600 dark:text-ink-300" />
//                       </motion.button>
//                     </div>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//         </motion.div>
//       </div>

//       {/* Image Preview Modal */}
//       <ImagePreviewModal src={previewImage} onClose={() => setPreviewImage(null)} />
//     </div>
//   );
// }




import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Search,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Download,
  MapPin,
  Image as ImageIcon,
  Map as MapIcon,
  List,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "react-router-dom";
import { api } from "../../utils/api";

// Mock API - Replace with your actual API


const StatusBadge = ({ status, label1, label2, isLocation = false }) => {
  const Icon = isLocation ? MapPin : (status ? CheckCircle : XCircle);
  const colorClass = status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700";
  const iconClass = status ? "text-green-600" : "text-red-600";
  const label = status ? label1 : label2;

  return (
    <div className="flex items-center gap-2">
      <Icon size={16} className={iconClass} />
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colorClass}`}>
        {label}
      </span>
    </div>
  );
};

const ImagePreviewModal = ({ src, onClose }) => (
  <AnimatePresence>
    {src && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-150 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="relative max-w-4xl w-full"
        >
          <motion.button
            onClick={onClose}
            className="absolute -top-12 right-0 text-white p-2 rounded-full hover:bg-white hover:text-orange-500 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <XCircle className="w-8 h-8" />
          </motion.button>
          <img
            src={src}
            className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl border-4 border-white"
            alt="preview"
            onClick={(e) => e.stopPropagation()}
          />
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const MapView = ({ records, onClose, selectedRecord, setSelectedRecord }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (records.length === 0) return;

    let isComponentMounted = true;

    const loadMapplsScript = () => {
      return new Promise((resolve, reject) => {
        if (window.mappls && window.mappls.Map) {
          resolve();
          return;
        }

        const existingScript = document.querySelector('script[src*="mappls.com"]');
        if (existingScript) {
          existingScript.addEventListener('load', () => {
            setTimeout(resolve, 500);
          });
          return;
        }

        const script = document.createElement('script');
        // Replace with your actual Mappls API key
        script.src = `https://apis.mappls.com/advancedmaps/api/${import.meta.env.VITE_MAPPLS_KEY}/map_sdk?layer=vector&v=3.0`;
        script.async = true;

        script.onload = () => {
          setTimeout(resolve, 500);
        };

        script.onerror = () => {
          reject(new Error('Failed to load Mappls SDK'));
        };

        document.head.appendChild(script);
      });
    };

    const isValidCoord = (lat, lon) => {
      if (lat === null || lon === null) return false;
      if (isNaN(lat) || isNaN(lon)) return false;
      if (lat === 0 && lon === 0) return false;
      return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
    };

    const updateMarkers = () => {
      if (!mapInstance.current) return;

      markersRef.current.forEach(marker => {
        try {
          marker.remove();
        } catch (e) {
          // Ignore
        }
      });
      markersRef.current = [];

      records.forEach((record) => {
        if (!isValidCoord(record.lat, record.long)) return;

        try {
          const popupContent = `
            <div style="padding: 12px; min-width: 240px;">
              <strong style="color: #f97316; font-size: 16px; display: block; margin-bottom: 8px;">${record.name}</strong>
              <div style="font-size: 13px; color: #666; line-height: 1.6;">
                <div style="margin-bottom: 4px;">
                  <strong style="color: #ea580c;">P No:</strong> ${record.pno}
                </div>
                <div style="margin-bottom: 4px;">
                  <strong style="color: #ea580c;">HS No:</strong> ${record.hs_no}
                </div>
                <div>
                  <strong style="color: #ea580c;">Status:</strong> ${record.hs_present ? 'Present' : 'Not Present'}
                </div>
              </div>
            </div>
          `;

          const marker = new window.mappls.Marker({
            map: mapInstance.current,
            position: { lat: record.lat, lng: record.long },
            fitbounds: false,
            popupHtml: popupContent,
            popupOptions: {
              offset: { 'bottom': [0, -20] },
              openPopup: false
            }
          });

          marker.addListener('click', () => setSelectedRecord(record));
          markersRef.current.push(marker);
        } catch (e) {
          console.error('Error adding marker:', e);
        }
      });
    };

    const initMap = async () => {
      try {
        await loadMapplsScript();

        if (!isComponentMounted) return;

        if (!window.mappls || !window.mappls.Map) {
          throw new Error('Mappls library not loaded properly');
        }

        if (mapInstance.current) {
          updateMarkers();
          return;
        }

        await new Promise(resolve => setTimeout(resolve, 200));

        if (!isComponentMounted || !mapRef.current) {
          return;
        }

        const validPoints = records.filter(r => isValidCoord(r.lat, r.long));

        let centerLat = 28.6139;
        let centerLng = 77.2090;

        if (validPoints.length > 0) {
          const avgLat = validPoints.reduce((sum, r) => sum + r.lat, 0) / validPoints.length;
          const avgLng = validPoints.reduce((sum, r) => sum + r.long, 0) / validPoints.length;
          centerLat = avgLat;
          centerLng = avgLng;
        }

        const mapOptions = {
          center: { lat: centerLat, lng: centerLng },
          zoom: validPoints.length > 0 ? 10 : 5,
        };

        const mapContainer = document.getElementById('attendance-map-container');
        if (!mapContainer) {
          console.error('Map container not found');
          return;
        }

        mapInstance.current = new window.mappls.Map(mapContainer, mapOptions);

        setTimeout(() => {
          if (!isComponentMounted) return;
          updateMarkers();
        }, 1500);

      } catch (error) {
        console.error('Error loading map:', error);
      }
    };

    const timer = setTimeout(() => {
      if (isComponentMounted) {
        initMap();
      }
    }, 300);

    return () => {
      isComponentMounted = false;
      clearTimeout(timer);

      markersRef.current.forEach(marker => {
        try {
          marker.remove();
        } catch (e) {
          // Ignore
        }
      });
      markersRef.current = [];
    };
  }, [records, setSelectedRecord]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gray-900 z-150"
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-r from-orange-600 to-orange-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white dark:bg-ink-900/20 p-2 rounded-lg backdrop-blur-sm">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">Attendance Map</h1>
                <p className="text-orange-100 text-sm hidden sm:block">
                  {records.length} locations on map
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="bg-white dark:bg-ink-900/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div
        ref={mapRef}
        id="attendance-map-container"
        className="w-full h-full"
        style={{ paddingTop: '80px' }}
      />

      {/* Stats Badge */}
      <motion.div
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="absolute top-24 left-4 z-10 bg-white dark:bg-ink-900 rounded-xl shadow-lg px-4 py-3 border-l-4 border-orange-500 hidden sm:block"
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          <p className="text-sm font-medium text-gray-700 dark:text-ink-200">
            <span className="text-orange-600 dark:text-accent-400 font-bold">{records.filter(r => r.lat && r.long).length}</span> active locations
          </p>
        </div>
      </motion.div>

      {/* Selected Record Info Card */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-20"
          >
            <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-2xl overflow-hidden border-2 border-orange-500">
              {/* Card Header */}
              <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="bg-white dark:bg-ink-900/20 p-2 rounded-lg backdrop-blur-sm flex-shrink-0">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-white truncate">
                        {selectedRecord.name}
                      </h3>
                      <p className="text-orange-100 text-sm">Officer Details</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="bg-white dark:bg-ink-900/20 hover:bg-white/30 p-1.5 rounded-lg transition-colors flex-shrink-0 ml-2"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
                      <div className="w-5 h-5 flex items-center justify-center text-orange-600 dark:text-accent-400 font-bold text-sm">
                        P
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
                        P Number
                      </p>
                      <p className="text-base font-semibold text-gray-900 dark:text-ink-50 break-words">
                        {selectedRecord.pno}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
                      <div className="w-5 h-5 flex items-center justify-center text-orange-600 dark:text-accent-400 font-bold text-sm">
                        #
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
                        HS Number
                      </p>
                      <p className="text-base font-semibold text-gray-900 dark:text-ink-50 break-words">
                        {selectedRecord.hs_no}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
                      {selectedRecord.hs_present ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
                        Presence Status
                      </p>
                      <p className={`text-base font-semibold ${selectedRecord.hs_present ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedRecord.hs_present ? 'Present' : 'Not Present'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
                      <MapPin className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
                        Location
                      </p>
                      <p className="text-sm text-gray-700 dark:text-ink-200 break-words">
                        {selectedRecord.lat.toFixed(4)}, {selectedRecord.long.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function HsAttendance() {
  const { id } = useParams();
  const [records, setRecords] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  const fetchAttendance = useCallback(async (page) => {
    setLoading(true);
    try {
      // Replace with your actual API endpoint
      const res = await api.get(`/attendance/hs-attendance/${id}?page=${page}&limit=${pagination.limit}`);
      // const res = await api.get(`/mock-attendance`);

      setRecords(res.data.data || []);
      setPagination({
        page: res.data.page,
        limit: res.data.limit,
        total: res.data.total,
        totalPages: res.data.totalPages
      });
    } catch (error) {
      console.error("Fetch Error:", error);
    }
    setLoading(false);
  }, [pagination.limit]);

  useEffect(() => {
    fetchAttendance(pagination.page);
  }, [fetchAttendance, pagination.page]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages && newPage !== pagination.page) {
      setPagination(prev => ({ ...prev, page: newPage }));
      fetchAttendance(newPage);
    }
  };

  const presentCount = records.filter(r => r.hs_present).length;

  return (
    <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
              <Users className="text-white" size={24} />
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-ink-50">
              Attendance <span className="text-orange-600 dark:text-accent-400">Overview</span>
            </h1>
          </div>
        </header>

        <motion.div
          className="bg-white dark:bg-ink-900 shadow-2xl rounded-3xl overflow-hidden border-t-4 border-orange-600"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Action Bar */}
          <div className="p-6 bg-gradient-to-r from-orange-500 to-orange-600 flex flex-col gap-4 md:flex-row justify-between items-center">
            <div className="flex gap-4">
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500">
                <p className="text-sm opacity-90">Total Records</p>
                <p className="text-2xl font-bold">{pagination.total}</p>
              </div>
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500">
                <p className="text-sm opacity-90">Present</p>
                <p className="text-2xl font-bold">{presentCount}</p>
              </div>
            </div>
            <motion.button
              onClick={() => setShowMap(true)}
              className="px-6 py-3 bg-white dark:bg-ink-900 text-orange-600 dark:text-accent-400 rounded-2xl font-semibold hover:bg-orange-50 transition-all flex items-center gap-2 shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <MapIcon size={20} />
              Show Map
            </motion.button>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
                <p className="text-gray-500 dark:text-ink-400 font-semibold">Loading attendance records...</p>
              </div>
            ) : records.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-ink-950 rounded-xl border-2 border-dashed border-gray-300 dark:border-ink-700">
                <Users className="text-gray-400 dark:text-ink-500 mb-4" size={64} />
                <p className="text-gray-600 dark:text-ink-300 font-semibold text-xl">No Attendance Records Found</p>
              </div>
            ) : (
              <>
                <div className="hidden lg:block overflow-hidden rounded-2xl border border-gray-200 dark:border-ink-800 shadow-md">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-orange-100 dark:bg-accent-900/30 text-gray-700 dark:text-ink-200 border-b border-orange-200 dark:border-ink-800">
                        <tr>
                          <th className="px-6 py-4 text-left font-bold">Officer Details</th>
                          <th className="px-6 py-4 text-left font-bold">HS No.</th>
                          <th className="px-6 py-4 text-left font-bold">HS Status</th>
                          <th className="px-6 py-4 text-center font-bold">Location</th>
                          <th className="px-6 py-4 text-center font-bold">Images</th>
                          <th className="px-6 py-4 text-left font-bold">Date & Time</th>
                          <th className="px-6 py-4 text-center font-bold">Remark</th>
                        </tr>
                      </thead>

                      <tbody className="bg-white dark:bg-ink-900 divide-y divide-gray-100">
                        {records.map((item) => (
                          <motion.tr
                            key={item._id}
                            className="hover:bg-orange-50 transition-colors"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <p className="font-semibold text-gray-800 dark:text-ink-100">{item.name}</p>
                                <p className="text-sm text-gray-500 dark:text-ink-400">P No: {item.pno}</p>
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-3 py-1 bg-orange-100 dark:bg-accent-900/30 text-orange-700 dark:text-accent-300 rounded-full text-sm font-semibold">
                                {item.hs_no}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <StatusBadge
                                status={item.hs_present}
                                label1="Present"
                                label2="Not Present"
                              />
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col text-xs items-center gap-1">
                                <MapPin size={16} className="text-orange-500" />
                                <span className="text-gray-600 dark:text-ink-300">{item.lat.toFixed(4)}, {item.long.toFixed(4)}</span>
                              </div>
                            </td>

                            <td className="px-1 py-4 min-w-[100px]">
                              <div className="flex gap-3 justify-center">
                                {item.officer_img_url && (
                                  <div className="relative group">
                                    <img
                                      src={item.officer_img_url}
                                      onClick={() => setPreviewImage(item.officer_img_url)}
                                      className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40 hover:border-orange-500 transition-all shadow-md"
                                      alt="officer"
                                    />
                                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Officer</span>
                                  </div>
                                )}
                                {item.hs_img_url && (
                                  <div className="relative group">
                                    <img
                                      src={item.hs_img_url}
                                      onClick={() => setPreviewImage(item.hs_img_url)}
                                      className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-green-300 hover:border-green-500 transition-all shadow-md"
                                      alt="hs"
                                    />
                                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">HS</span>
                                  </div>
                                )}
                                {!item.officer_img_url && !item.hs_img_url && (
                                  <ImageIcon size={24} className="text-gray-300" />
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2 text-gray-600 dark:text-ink-300">
                                <Calendar size={14} className="text-orange-500" />
                                <div>
                                  <p className="text-sm font-medium">{new Date(item.createdAt).toLocaleDateString()}</p>
                                  <p className="text-xs text-gray-500 dark:text-ink-400">{new Date(item.createdAt).toLocaleTimeString()}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-1 py-4 text-start">
                              <span className="px-3 py-1  text-orange-700 dark:text-accent-300 rounded-full text-sm font-semibold">
                                {item?.text ? item?.text : "-"}
                              </span>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="lg:hidden space-y-4">
                  {records.map((item) => (
                    <motion.div
                      key={item._id}
                      className="bg-white dark:bg-ink-900 rounded-2xl p-5 border border-orange-200 dark:border-ink-800 shadow-md"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex items-start justify-between border-b pb-3 mb-3 border-orange-100 dark:border-ink-800">
                        <h3 className="font-bold text-gray-800 dark:text-ink-100 text-lg">{item.name}</h3>
                        <span className="px-2 py-1 bg-orange-100 dark:bg-accent-900/30 text-orange-700 dark:text-accent-300 rounded-lg text-xs font-semibold">
                          {item.hs_no}
                        </span>
                      </div>

                      <div className="space-y-3 mb-4">
                        <p className="text-sm text-gray-500 dark:text-ink-400">P No: <span className="font-medium text-gray-700 dark:text-ink-200">{item.pno}</span></p>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600 dark:text-ink-300">Status:</span>
                          <StatusBadge status={item.hs_present} label1="Present" label2="Not Present" />
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-sm text-gray-600 dark:text-ink-300">Location:</span>
                          <span className="text-gray-700 dark:text-ink-200">{item.lat.toFixed(4)}, {item.long.toFixed(4)}</span>
                        </div>
                      </div>

                      {/* {Remark} */}
                      <div className="w-full  text-xs flex gap-2 items-center justify-between mb-3">
                        <p className="text-sm text-gray-500 dark:text-ink-400 shrink-0">Remark : </p>
                        <span> {item?.text ? item?.text : "-"} </span>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-orange-100 dark:border-ink-800">
                        <div className="flex gap-2">
                          {item.officer_img_url && (
                            <img
                              src={item.officer_img_url}
                              onClick={() => setPreviewImage(item.officer_img_url)}
                              className="w-10 h-10 rounded-full object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40 shadow-sm"
                              alt="officer"
                            />
                          )}
                          {item.hs_img_url && (
                            <img
                              src={item.hs_img_url}
                              onClick={() => setPreviewImage(item.hs_img_url)}
                              className="w-10 h-10 rounded-full object-cover cursor-pointer border-2 border-green-300 shadow-sm"
                              alt="hs"
                            />
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-ink-400">
                          <Calendar size={12} className="text-orange-500" />
                          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-ink-800">
                    <p className="text-sm text-gray-600 dark:text-ink-300">
                      Showing <span className="font-semibold text-orange-600 dark:text-accent-400">{((pagination.page - 1) * pagination.limit) + 1}</span> to{" "}
                      <span className="font-semibold text-orange-600 dark:text-accent-400">
                        {Math.min(pagination.page * pagination.limit, pagination.total)}
                      </span>{" "}
                      of <span className="font-semibold text-orange-600 dark:text-accent-400">{pagination.total}</span> records
                    </p>

                    <div className="flex items-center gap-2">
                      <motion.button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className="p-2 rounded-xl border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        whileHover={pagination.page !== 1 ? { scale: 1.05 } : {}}
                        whileTap={pagination.page !== 1 ? { scale: 0.95 } : {}}
                      >
                        <ChevronLeft size={20} className="text-gray-600 dark:text-ink-300" />
                      </motion.button>

                      <div className="flex gap-2">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                          .filter(pageNum =>
                            pageNum === 1 ||
                            pageNum === pagination.totalPages ||
                            (pageNum >= pagination.page - 1 && pageNum <= pagination.page + 1)
                          )
                          .map(pageNum => (
                            <motion.button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              className={`w-10 h-10 rounded-xl font-semibold transition-all ${pagination.page === pageNum
                                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
                                : "border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 text-gray-600 dark:text-ink-300"
                                }`}
                              whileHover={pagination.page !== pageNum ? { scale: 1.05 } : {}}
                              whileTap={pagination.page !== pageNum ? { scale: 0.95 } : {}}
                            >
                              {pageNum}
                            </motion.button>
                          ))
                        }
                      </div>

                      <motion.button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.totalPages}
                        className="p-2 rounded-xl border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        whileHover={pagination.page !== pagination.totalPages ? { scale: 1.05 } : {}}
                        whileTap={pagination.page !== pagination.totalPages ? { scale: 0.95 } : {}}
                      >
                        <ChevronRight size={20} className="text-gray-600 dark:text-ink-300" />
                      </motion.button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>

      <ImagePreviewModal src={previewImage} onClose={() => setPreviewImage(null)} />

      <AnimatePresence>
        {showMap && (
          <MapView
            records={records}
            onClose={() => setShowMap(false)}
            selectedRecord={selectedRecord}
            setSelectedRecord={setSelectedRecord}
          />
        )}
      </AnimatePresence>
    </div>
  );
}