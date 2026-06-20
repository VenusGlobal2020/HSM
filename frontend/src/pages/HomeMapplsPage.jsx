// import { useState, useEffect, useRef } from 'react';
// import { MapPin, Loader2, AlertCircle, X } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import toast, { Toaster } from 'react-hot-toast';
// import { api } from '../utils/api';
// import { useAuth } from '../context/AuthContext';

// const DEFAULT_CENTER = [27.5, 80.0]; // UP
// const DEFAULT_ZOOM = 6;

// const HSMapViewer = () => {
//   const [hsData, setHsData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedHS, setSelectedHS] = useState(null);
//   const mapRef = useRef(null);
//   const mapInstance = useRef(null);
//   const markersRef = useRef([]);

//   // ---------------------------------------------------------

//   const { user } = useAuth();

//   const [superAdmins, setSuperAdmins] = useState([]);
//   const [baseAdmins, setBaseAdmins] = useState([]);
//   const [admins, setAdmins] = useState([]);

//   const [selectedSuper, setSelectedSuper] = useState("");
//   const [selectedBase, setSelectedBase] = useState("");
//   const [selectedAdmin, setSelectedAdmin] = useState("");

//   const [searching, setSearching] = useState(false);

//   const [filters, setFilters] = useState({});



//   useEffect(() => {
//     if (!user?.role) return;

//     // MASTER / MASTER_ADMIN → load super admins
//     if (["master", "master_admin"].includes(user.role)) {
//       api.get("/users/super-admins")
//         .then(res => setSuperAdmins(res.data.data || []))
//         .catch(() => toast.error("Failed to load super admins"));
//     }

//     // SUPER_ADMIN → load base admins (self id)
//     if (user?.role === "super_admin") {
//       setSelectedSuper(user?.id)
//       api.get(`/users/base-admins/${user.id}`)
//         .then(res => setBaseAdmins(res.data.data || []))
//         .catch(() => toast.error("Failed to load base admins"));
//     }

//     // BASE_ADMIN → load admins (self id)
//     if (user.role === "base_admin") {
//       setSelectedBase(user?.id)
//       api.get(`/users/admins/${user.id}`)
//         .then(res => setAdmins(res.data.data || []))
//         .catch(() => toast.error("Failed to load admins"));
//     }

//   }, [user?.role, user?._id]);


//   useEffect(() => {
//     if (!selectedSuper) {
//       setBaseAdmins([]);
//       setSelectedBase("");
//       return;
//     }

//     api.get(`/users/base-admins/${selectedSuper}`)
//       .then(res => setBaseAdmins(res.data.data || []))
//       .catch(() => toast.error("Failed to load base admins"));
//   }, [selectedSuper]);

//   useEffect(() => {
//     if (!selectedBase) {
//       setAdmins([]);
//       setSelectedAdmin("");
//       return;
//     }

//     api.get(`/users/admins/${selectedBase}`)
//       .then(res => setAdmins(res.data.data || []))
//       .catch(() => toast.error("Failed to load admins"));
//   }, [selectedBase]);


//   const handleSearch = async () => {
//     setSearching(true);

//     try {
//       const query = {};

//       if (selectedAdmin) {
//         query.admin = selectedAdmin;
//       } else if (selectedBase) {
//         query.created_by = selectedBase;
//       } else if (selectedSuper) {
//         query.super_parent = selectedSuper;
//       }

//       setFilters(query); // 🔥 triggers HS refetch
//     } catch (err) {
//       toast.error("Search failed");
//     } finally {
//       setSearching(false);
//     }
//   };




//   // ----------------------------------------------------------------------------

//   // Fetch HS data
//   // useEffect(() => {
//   //   const fetchHSData = async () => {
//   //     try {
//   //       const response = await api.get('/hs/lat-long', {
//   //         params: filters
//   //       });


//   //       const data = response.data;
//   //       setHsData(data.data || []);
//   //     } catch (err) {
//   //       toast.error('Failed to fetch HS locations');
//   //       console.error('Error fetching HS data:', err);
//   //     } finally {
//   //       setLoading(false);
//   //     }
//   //   };

//   //   fetchHSData();
//   // }, [filters]);

//   useEffect(() => {
//     let isMounted = true;

//     const fetchHSData = async () => {
//       try {

//         setLoading(true);

//         const response = await api.get("/hs/lat-long", {
//           params: filters && Object.keys(filters).length ? filters : undefined
//         });

//         if (!isMounted) return;

//         setHsData(response.data?.data || []);
//       } catch (err) {
//         if (isMounted) {
//           toast.error("Failed to fetch HS locations");
//           console.error("Error fetching HS data:", err);
//         }
//       } finally {
//         if (isMounted) {
//           setLoading(false);
//         }
//       }
//     };

//     fetchHSData();

//     return () => {
//       isMounted = false;
//     };
//   }, [filters]);


//   // Initialize Mappls Map
//   useEffect(() => {
//     if (hsData.length === 0) return;

//     let isMounted = true;

//     const initMap = async () => {
//       // Load Mappls SDK
//       if (!window.mappls || !window.mappls.Map) {
//         await new Promise((resolve, reject) => {
//           const script = document.createElement('script');
//           script.src = `https://apis.mappls.com/advancedmaps/api/${import.meta.env.VITE_MAPPLS_KEY}/map_sdk?layer=vector&v=3.0`;
//           script.async = true;
//           script.onload = resolve;
//           script.onerror = () => reject(new Error('Failed to load Mappls SDK'));
//           document.head.appendChild(script);
//         });
//       }

//       if (!isMounted || !mapRef.current) return;

//       // Initialize map if not exists
//       if (!mapInstance.current) {
//         mapInstance.current = new window.mappls.Map(mapRef.current, {
//           center: { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] },
//           zoom: DEFAULT_ZOOM,
//         });
//       }

//       // Clear existing markers
//       markersRef.current.forEach(m => m.remove());
//       markersRef.current = [];

//       const bounds = new window.mappls.LatLngBounds();

//       hsData.forEach(hs => {
//         if (!hs.lat_long) return;
//         const [lat, lng] = hs.lat_long.split(',').map(c => parseFloat(c.trim()));
//         if (isNaN(lat) || isNaN(lng)) return;

//         const marker = new window.mappls.Marker({
//           map: mapInstance.current,
//           position: { lat, lng },
//           popupHtml: `<div><strong>${hs.name}</strong><br/>HS No: ${hs.hs_no}</div>`,
//         });

//         marker.addListener('click', () => setSelectedHS(hs));

//         markersRef.current.push(marker);
//         bounds.extend({ lat, lng });
//       });

//       // Fit map to markers
//       if (!bounds.isEmpty()) {
//         mapInstance.current.fitBounds(bounds, { padding: 50 });
//       }
//     };

//     initMap();

//     return () => {
//       isMounted = false;
//     };
//   }, [hsData]);


//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen bg-paper-50 dark:bg-ink-950">
//         <Toaster />
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           className="flex flex-col items-center gap-4"
//         >
//           <Loader2 className="w-12 h-12 text-orange-600 dark:text-accent-400 animate-spin" />
//           <p className="text-orange-800 dark:text-accent-300 font-medium">Loading HS locations...</p>
//         </motion.div>
//       </div>
//     );
//   }

//   return (
//     <div className="relative w-full h-screen bg-gray-900 overflow-hidden ">
//       <Toaster position="top-right" />

//       {/* Role-based Filters */}
//       <div className=" bg-white dark:bg-ink-900 shadow-lg p-4 flex flex-wrap gap-3">

//         {/* SUPER ADMIN */}
//         {["master", "master_admin",].includes(user?.role) && (
//           <select
//             value={selectedSuper}
//             onChange={e => setSelectedSuper(e.target.value)}
//             className="border rounded-lg px-3 py-2 text-sm"
//           >
//             <option value="">Select Super Admin</option>
//             {superAdmins.map(sa => (
//               <option key={sa._id} value={sa._id}>
//                 {sa.username}
//               </option>
//             ))}
//           </select>
//         )}

//         {/* BASE ADMIN */}
//         {["master", "master_admin", "super_admin"].includes(user?.role) && (
//           <select
//             value={selectedBase}
//             onChange={e => setSelectedBase(e.target.value)}
//             className="border rounded-lg px-3 py-2 text-sm"
//             disabled={!selectedSuper && user?.role !== "base_admin"}
//           >
//             <option value="">Select Base Admin</option>
//             {baseAdmins.map(ba => (
//               <option key={ba._id} value={ba._id}>
//                 {ba.username}
//               </option>
//             ))}
//           </select>
//         )}

//         {/* ADMIN */}
//         {["master", "master_admin", "super_admin", "base_admin"].includes(user?.role) && (
//           <select
//             value={selectedAdmin}
//             onChange={e => setSelectedAdmin(e.target.value)}
//             className="border rounded-lg px-3 py-2 text-sm"
//             disabled={!selectedBase}
//           >
//             <option value="">Select Admin</option>
//             {admins.map(a => (
//               <option key={a._id} value={a._id}>
//                 {a.username}
//               </option>
//             ))}
//           </select>
//         )}

//         {/* SEARCH BUTTON */}
//         {["master", "master_admin", "super_admin", "base_admin"].includes(user?.role) && (
//           <button
//             onClick={handleSearch}
//             disabled={searching}
//             className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-700 disabled:opacity-50"
//           >
//             {searching ? "Searching..." : "Search"}
//           </button>
//         )}
//       </div>

//       {/* Header */}
//       {/* <motion.div
//         initial={{ y: -100 }}
//         animate={{ y: 0 }}
//         className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-r from-orange-600 to-orange-500 shadow-lg"
//       >
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="bg-white dark:bg-ink-900/20 p-2 rounded-lg backdrop-blur-sm">
//                 <MapPin className="w-6 h-6 text-white" />
//               </div>
//               <div>
//                 <h1 className="text-xl sm:text-2xl font-bold text-white">HS Locations</h1>
//                 <p className="text-orange-100 text-sm hidden sm:block">
//                   {hsData.length} locations on map
//                 </p>
//               </div>
//             </div>
//             <div className="bg-white dark:bg-ink-900/20 backdrop-blur-sm px-4 py-2 rounded-lg">
//               <p className="text-white font-semibold text-sm sm:text-base">
//                 Total: <span className="text-orange-100">{hsData.length}</span>
//               </p>
//             </div>
//           </div>
//         </div>
//       </motion.div> */}




//       {/* Map Container */}
//       <div
//         ref={mapRef}
//         id="hs-mappls-map-container"
//         className="w-full h-full"
//         style={{ paddingTop: '80px', minHeight: '400px' }}
//       />

//       {/* No Data Message */}
//       {hsData.length === 0 && !loading && (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="absolute inset-0 flex items-center justify-center bg-paper-50 dark:bg-ink-950"
//         >
//           <div className="text-center p-8 bg-white dark:bg-ink-900 rounded-2xl shadow-xl max-w-md mx-4">
//             {/* Role-based Filters */}
//             <div className=" bg-white dark:bg-ink-900  p-4 flex flex-wrap gap-3 mb-3">

//               {/* SUPER ADMIN */}
//               {["master", "master_admin",].includes(user?.role) && (
//                 <select
//                   value={selectedSuper}
//                   onChange={e => setSelectedSuper(e.target.value)}
//                   className="border rounded-lg px-3 py-2 text-sm"
//                 >
//                   <option value="">Select Super Admin</option>
//                   {superAdmins.map(sa => (
//                     <option key={sa._id} value={sa._id}>
//                       {sa.username}
//                     </option>
//                   ))}
//                 </select>
//               )}

//               {/* BASE ADMIN */}
//               {["master", "master_admin", "super_admin"].includes(user?.role) && (
//                 <select
//                   value={selectedBase}
//                   onChange={e => setSelectedBase(e.target.value)}
//                   className="border rounded-lg px-3 py-2 text-sm"
//                   disabled={!selectedSuper && user?.role !== "base_admin"}
//                 >
//                   <option value="">Select Base Admin</option>
//                   {baseAdmins.map(ba => (
//                     <option key={ba._id} value={ba._id}>
//                       {ba.username}
//                     </option>
//                   ))}
//                 </select>
//               )}

//               {/* ADMIN */}
//               {["master", "master_admin", "super_admin", "base_admin"].includes(user?.role) && (
//                 <select
//                   value={selectedAdmin}
//                   onChange={e => setSelectedAdmin(e.target.value)}
//                   className="border rounded-lg px-3 py-2 text-sm"
//                   disabled={!selectedBase}
//                 >
//                   <option value="">Select Admin</option>
//                   {admins.map(a => (
//                     <option key={a._id} value={a._id}>
//                       {a.username}
//                     </option>
//                   ))}
//                 </select>
//               )}

//               {/* SEARCH BUTTON */}
//               {["master", "master_admin", "super_admin", "base_admin"].includes(user?.role) && (
//                 <button
//                   onClick={handleSearch}
//                   disabled={searching}
//                   className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-700 disabled:opacity-50"
//                 >
//                   {searching ? "Searching..." : "Search"}
//                 </button>
//               )}
//             </div>
//             <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
//             <h2 className="text-2xl font-bold text-gray-800 dark:text-ink-100 mb-2">No HS Locations</h2>
//             <p className="text-gray-600 dark:text-ink-300">No HS data available to display on the map.</p>
//           </div>
//         </motion.div>
//       )}

//       {/* Info Card */}
//       <AnimatePresence>
//         {selectedHS && (
//           <motion.div
//             initial={{ opacity: 0, y: 100 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 100 }}
//             transition={{ type: "spring", damping: 25, stiffness: 300 }}
//             className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-20"
//           >
//             <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-2xl overflow-hidden border-2 border-orange-500">
//               {/* Card Header */}
//               <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-4">
//                 <div className="flex items-start justify-between">
//                   <div className="flex items-center gap-3 flex-1 min-w-0">
//                     <div className="bg-white dark:bg-ink-900/20 p-2 rounded-lg backdrop-blur-sm flex-shrink-0">
//                       <MapPin className="w-5 h-5 text-white" />
//                     </div>
//                     <div className="min-w-0 flex-1">
//                       <h3 className="text-lg font-bold text-white truncate">
//                         {selectedHS.name}
//                       </h3>
//                       <p className="text-orange-100 text-sm">HS Details</p>
//                     </div>
//                   </div>
//                   <button
//                     onClick={() => setSelectedHS(null)}
//                     className="bg-white dark:bg-ink-900/20 hover:bg-white/30 p-1.5 rounded-lg transition-colors flex-shrink-0 ml-2"
//                   >
//                     <X className="w-5 h-5 text-white" />
//                   </button>
//                 </div>
//               </div>

//               {/* Card Body */}
//               <div className="p-6 space-y-4">
//                 <div className="space-y-3">
//                   <div className="flex items-start gap-3">
//                     <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
//                       <div className="w-5 h-5 flex items-center justify-center text-orange-600 dark:text-accent-400 font-bold text-sm">
//                         #
//                       </div>
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
//                         HS Number
//                       </p>
//                       <p className="text-base font-semibold text-gray-900 dark:text-ink-50 break-words">
//                         {selectedHS.hs_no}
//                       </p>
//                     </div>
//                   </div>

//                   <div className="flex items-start gap-3">
//                     <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
//                       <svg className="w-5 h-5 text-orange-600 dark:text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
//                       </svg>
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
//                         District
//                       </p>
//                       <p className="text-base font-semibold text-gray-900 dark:text-ink-50 break-words">
//                         {selectedHS.district || 'Not specified'}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Stats Badge */}
//       <motion.div
//         initial={{ opacity: 0, x: -100 }}
//         animate={{ opacity: 1, x: 0 }}
//         transition={{ delay: 0.2 }}
//         className="absolute top-24 left-4 z-10 bg-white dark:bg-ink-900 rounded-xl shadow-lg px-4 py-3 border-l-4 border-orange-500 hidden sm:block"
//       >
//         <div className="flex items-center gap-2">
//           <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
//           <p className="text-sm font-medium text-gray-700 dark:text-ink-200">
//             <span className="text-orange-600 dark:text-accent-400 font-bold">{hsData.filter(hs => hs.lat_long).length}</span> active locations
//           </p>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// export default HSMapViewer;

import { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DEFAULT_CENTER = [27.5, 80.0]; // Fallback if geolocation fails
const DEFAULT_ZOOM = 7;

const HSMapViewer = () => {
  const [hsData, setHsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHS, setSelectedHS] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  const { user } = useAuth();

  const [superAdmins, setSuperAdmins] = useState([]);
  const [baseAdmins, setBaseAdmins] = useState([]);
  const [admins, setAdmins] = useState([]);

  const [selectedSuper, setSelectedSuper] = useState("");
  const [selectedBase, setSelectedBase] = useState("");
  const [selectedAdmin, setSelectedAdmin] = useState("");

  const [searching, setSearching] = useState(false);
  const [filters, setFilters] = useState({});

  // Get user's live location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Geolocation error:', error);
          // Fallback to default location
          setUserLocation({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
        }
      );
    } else {
      setUserLocation({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
    }
  }, []);

  useEffect(() => {
    if (!user?.role) return;

    if (["master", "master_admin"].includes(user.role)) {
      api.get("/users/super-admins")
        .then(res => setSuperAdmins(res.data.data || []))
        .catch(() => toast.error("Failed to load super admins"));
    }

    if (user?.role === "super_admin") {
      setSelectedSuper(user?.id)
      api.get(`/users/base-admins/${user.id}`)
        .then(res => setBaseAdmins(res.data.data || []))
        .catch(() => toast.error("Failed to load base admins"));
    }

    if (user?.role === "base_admin") {
      setSelectedBase(user?.id)
      api.get(`/users/admins/${user.id}`)
        .then(res => setAdmins(res.data.data || []))
        .catch(() => toast.error("Failed to load admins"));
    }
    
  }, [user?.role, user?._id]);

  useEffect(() => {
    if (!selectedSuper) {
      setBaseAdmins([]);
      setSelectedBase("");
      return;
    }

    api.get(`/users/base-admins/${selectedSuper}`)
      .then(res => setBaseAdmins(res.data.data || []))
      .catch(() => toast.error("Failed to load base admins"));
  }, [selectedSuper]);

  useEffect(() => {
    if (!selectedBase) {
      setAdmins([]);
      setSelectedAdmin("");
      return;
    }

    api.get(`/users/admins/${selectedBase}`)
      .then(res => setAdmins(res.data.data || []))
      .catch(() => toast.error("Failed to load admins"));
  }, [selectedBase]);

  const handleSearch = async () => {
    setSearching(true);

    try {
      const query = {};

      if (selectedAdmin) {
        query.admin = selectedAdmin;
      } else if (selectedBase) {
        query.created_by = selectedBase;
      } else if (selectedSuper) {
        query.super_parent = selectedSuper;
      }

      setFilters(query);
    } catch (err) {
      toast.error("Search failed");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchHSData = async () => {
      try {
        setLoading(true);

        const response = await api.get("/hs/lat-long", {
          params: filters && Object.keys(filters).length ? filters : undefined
        });

        if (!isMounted) return;

        setHsData(response.data?.data || []);
      } catch (err) {
        if (isMounted) {
          toast.error("Failed to fetch HS locations");
          console.error("Error fetching HS data:", err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchHSData();

    return () => {
      isMounted = false;
    };
  }, [filters]);

  // Initialize Mappls Map
  useEffect(() => {
    if (!userLocation) return; // Wait for user location

    let isMounted = true;

    const initMap = async () => {
      // Load Mappls SDK
      if (!window.mappls || !window.mappls.Map) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `https://apis.mappls.com/advancedmaps/api/${import.meta.env.VITE_MAPPLS_KEY}/map_sdk?layer=vector&v=3.0`;
          script.async = true;
          script.onload = resolve;
          script.onerror = () => reject(new Error('Failed to load Mappls SDK'));
          document.head.appendChild(script);
        });
      }

      if (!isMounted || !mapRef.current) return;

      // Initialize map if not exists
      if (!mapInstance.current) {
        mapInstance.current = new window.mappls.Map(mapRef.current, {
          center: userLocation,
          zoom: DEFAULT_ZOOM,
        });
      }

      // Clear existing markers
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      if (hsData.length > 0) {
        const bounds = new window.mappls.LatLngBounds();

        hsData.forEach(hs => {
          if (!hs.lat_long) return;
          const [lat, lng] = hs.lat_long.split(',').map(c => parseFloat(c.trim()));
          if (isNaN(lat) || isNaN(lng)) return;

          const marker = new window.mappls.Marker({
            map: mapInstance.current,
            position: { lat, lng },
            popupHtml: `<div><strong>${hs.name}</strong><br/>HS No: ${hs.hs_no}</div>`,
          });

          marker.addListener('click', () => setSelectedHS(hs));

          markersRef.current.push(marker);
          bounds.extend({ lat, lng });
        });

        // Fit map to markers
        if (!bounds.isEmpty()) {
          mapInstance.current.fitBounds(bounds, { padding: 50 });
        }
      } else {
        // No data, center on user location
        mapInstance.current.setCenter(userLocation);
        mapInstance.current.setZoom(DEFAULT_ZOOM);
      }
    };

    initMap();

    return () => {
      isMounted = false;
    };
  }, [hsData, userLocation]);

  if (loading && !userLocation) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-paper-50 dark:bg-ink-950">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-orange-600 dark:text-accent-400 animate-spin" />
          <p className="text-orange-800 dark:text-accent-300 font-medium">Loading...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gray-900 overflow-hidden">

      {/* Role-based Filters - Fixed position */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-white dark:bg-ink-900 shadow-lg p-4 flex flex-wrap gap-3">
        {/* SUPER ADMIN */}
        {["master", "master_admin"].includes(user?.role) && (
          <select
            value={selectedSuper}
            onChange={e => setSelectedSuper(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Select Super Admin</option>
            {superAdmins.map(sa => (
              <option key={sa._id} value={sa._id}>
                {sa.username}
              </option>
            ))}
          </select>
        )}

        {/* BASE ADMIN */}
        {["master", "master_admin", "super_admin"].includes(user?.role) && (
          <select
            value={selectedBase}
            onChange={e => setSelectedBase(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
            disabled={!selectedSuper && user?.role !== "super_admin"}
          >
            <option value="">Select Base Admin</option>
            {baseAdmins.map(ba => (
              <option key={ba._id} value={ba._id}>
                {ba.username}
              </option>
            ))}
          </select>
        )}

        {/* ADMIN */}
        {["master", "master_admin", "super_admin", "base_admin"].includes(user?.role) && (
          <select
            value={selectedAdmin}
            onChange={e => setSelectedAdmin(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
            disabled={!selectedBase  && user?.role !== "base_admin"}
          >
            <option value="">Select Admin</option>
            {admins.map(a => (
              <option key={a._id} value={a._id}>
                {a.username}
              </option>
            ))}
          </select>
        )}

        {/* SEARCH BUTTON */}
        {["master", "master_admin", "super_admin", "base_admin"].includes(user?.role) && (
          <button
            onClick={handleSearch}
            disabled={searching}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-700 disabled:opacity-50"
          >
            {searching ? "Searching..." : "Search"}
          </button>
        )}
      </div>

      {/* Map Container - Full height with padding for filters */}
      <div
        ref={mapRef}
        id="hs-mappls-map-container"
        className="absolute top-0 left-0 right-0 bottom-0 w-full h-full"
        style={{ paddingTop: '72px' }}
      />

      {/* No Data Message */}
      {hsData.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center bg-paper-50 dark:bg-ink-950 pointer-events-none"
          style={{ top: '72px' }}
        >
          <div className="text-center p-8 bg-white dark:bg-ink-900 rounded-2xl shadow-xl max-w-md mx-4 pointer-events-auto">
            <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-ink-100 mb-2">No HS Locations</h2>
            <p className="text-gray-600 dark:text-ink-300">No HS data available to display on the map.</p>
          </div>
        </motion.div>
      )}

      {/* Info Card */}
      <AnimatePresence>
        {selectedHS && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-30"
          >
            <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-2xl overflow-hidden border-2 border-orange-500">
              {/* Card Header */}
              <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="bg-white dark:bg-ink-900/20 p-2 rounded-lg backdrop-blur-sm flex-shrink-0">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-white truncate">
                        {selectedHS.name}
                      </h3>
                      <p className="text-orange-100 text-sm">HS Details</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedHS(null)}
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
                        #
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
                        HS Number
                      </p>
                      <p className="text-base font-semibold text-gray-900 dark:text-ink-50 break-words">
                        {selectedHS.hs_no}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-orange-100 dark:bg-accent-900/30 p-2 rounded-lg mt-0.5">
                      <svg className="w-5 h-5 text-orange-600 dark:text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-ink-400 uppercase tracking-wide mb-1">
                        District
                      </p>
                      <p className="text-base font-semibold text-gray-900 dark:text-ink-50 break-words">
                        {selectedHS.district || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Badge */}
      <motion.div
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="absolute left-4 z-20 bg-white dark:bg-ink-900 rounded-xl shadow-lg px-4 py-3 border-l-4 border-orange-500 hidden sm:block"
        style={{ top: '88px' }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          <p className="text-sm font-medium text-gray-700 dark:text-ink-200">
            <span className="text-orange-600 dark:text-accent-400 font-bold">{hsData.filter(hs => hs.lat_long).length}</span> active locations
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default HSMapViewer;