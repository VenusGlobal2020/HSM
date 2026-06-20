

import React, { useEffect, useState, useCallback } from "react";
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
  Image as ImageIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../utils/api"; // Ensure this is correctly configured

// --- Utility Components ---

/**
 * Renders a customizable status badge.
 */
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

/**
 * Renders the image preview modal with subtle animations.
 */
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
            onClick={(e) => e.stopPropagation()} // Prevent click from closing modal
          />
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// --- Main Component ---

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10, // Adjusted for cleaner table view
    total: 0,
    totalPages: 0
  });

  const fetchAttendance = useCallback(async (page, currentSearch) => {
    setLoading(true);
    try {
      const res = await api.get(`/attendance/get-attendance?page=${page}&limit=${pagination.limit}&search=${currentSearch}`);

      setRecords(res.data.data || []);
      setPagination({
        page: res.data.page,
        limit: res.data.limit,
        total: res.data.total,
        totalPages: res.data.totalPages
      });
    } catch (error) {
      console.error("Fetch Error:", error);
      // Using a simple toast notification for professional feel
      // Requires 'react-hot-toast' to be configured
      // toast.error("Failed to fetch attendance records."); 
    }
    setLoading(false);
  }, [pagination.limit]);

  useEffect(() => {
    // Initial load or pagination change
    fetchAttendance(pagination.page, search);
  }, [fetchAttendance, pagination.page]);

  const handleSearch = () => {
    // Reset to page 1 for a new search
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchAttendance(1, search);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages && newPage !== pagination.page) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  // Calculate stats from current page records for the stats bar
  const presentCount = records.filter(r => r.hs_present).length;
  const inRangeCount = records.filter(r => r.status).length;
  const recordsOnPage = records.length;


  return (
    <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
              <Users className="text-white" size={24} />
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-ink-50">
              Attendance <span className="text-orange-600 dark:text-accent-400">Overview</span>
            </h1>
          </div>
          <p className="text-lg text-gray-500 dark:text-ink-400">View and manage all officer attendance records.</p>
        </header>

        {/* Main Card with Slide-in Animation */}
        <motion.div
          className="bg-white dark:bg-ink-900 shadow-2xl rounded-3xl overflow-hidden border-t-4 border-orange-600"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >

          {/* Search and Filter Bar */}
          <div className="p-6 bg-gradient-to-r from-orange-500 to-orange-600">
            <div className="flex flex-col md:flex-row gap-4">

              {/* Search Input */}
              <div className="relative flex-1">
                <Search size={20} className="absolute top-1/2 -translate-y-1/2 left-4 text-gray-400 dark:text-ink-500" />
                <input
                  type="text"
                  placeholder="Search by name or P number..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-transparent rounded-2xl focus:border-orange-200 focus:outline-none transition-all bg-white dark:bg-ink-900 text-gray-800 dark:text-ink-100 placeholder-gray-400"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>

              {/* Search Button */}
              <motion.button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-3 bg-white dark:bg-ink-900 text-orange-600 dark:text-accent-400 rounded-2xl font-semibold hover:bg-orange-50 transition-all shadow-lg flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                <span className="hidden sm:inline">Search</span>
              </motion.button>

              {/* Export Button (Placeholder) */}
              {/* <motion.button
                className="px-6 py-3 bg-white dark:bg-ink-900 text-orange-600 dark:text-accent-400 rounded-2xl font-semibold hover:bg-orange-50 transition-all shadow-lg flex items-center justify-center gap-2 whitespace-nowrap"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Download size={18} />
                <span className="hidden sm:inline">Export CSV</span>
              </motion.button> */}
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500 shadow-md">
                <p className="text-sm opacity-90">Total Records</p>
                <p className="text-2xl font-bold">{pagination.total}</p>
              </div>
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500 shadow-md">
                <p className="text-sm opacity-90">Current Page</p>
                <p className="text-2xl font-bold">{pagination.page} / {pagination.totalPages}</p>
              </div>
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500 shadow-md">
                <p className="text-sm opacity-90">Present on Page</p>
                <p className="text-2xl font-bold">{presentCount} / {recordsOnPage}</p>
              </div>
            </div>
          </div>

          {/* Table Section */}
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
                <p className="text-gray-400 dark:text-ink-500 text-sm mt-2">Try adjusting your search criteria or refreshing the page.</p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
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

                            <td className="px-6 py-4 whitespace-nowrap text-xs text-orange-600 dark:text-accent-400">
                              <MapPin size={18} className="text-orange-400 mx-auto mb-2" />
                              {`${item.lat.toFixed(4)},${item.long.toFixed(4)}`}
                            </td>

                            <td className="px-1 py-4 min-w-[100px] ">
                              <div className="flex gap-3 justify-center">
                                {item.officer_img_url && (
                                  <div className="relative group">
                                    <img
                                      src={item.officer_img_url}
                                      onClick={() => setPreviewImage(item.officer_img_url)}
                                      className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40 hover:border-orange-500 transition-all shadow-md"
                                      alt="officer"
                                    />
                                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Officer Image</span>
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
                                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">HS Image</span>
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
                            <td className="px-1 py-4">
                              <span className="px-3 py-1 w-full  text-orange-700 dark:text-accent-300 rounded-full text-xs font-semibold">
                                {item?.text ? item?.text : "-"}
                              </span>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Card View */}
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
                          <span className="text-sm text-gray-600 dark:text-ink-300">HS Status:</span>
                          <StatusBadge status={item.hs_present} label1="Present" label2="Not Present" />
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-sm text-gray-600 dark:text-ink-300">Location:</span>
                          {`${item.lat.toFixed(4)},${item.long.toFixed(4)}`}
                        </div>
                      </div>
                      {/* {Remark} */}
                      <div className="w-full  text-xs flex gap-2 items-center justify-between mb-3">
                        <p className="text-sm text-gray-500 dark:text-ink-400 shrink-0">Remark : </p>
                        <span> {item?.text ? item?.text : "-"} </span>
                      </div>

                      {/* Images & Date */}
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

                {/* Pagination Controls */}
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

                      {/* Page Numbers Logic (Simplified for brevity) */}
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

      {/* Image Preview Modal */}
      <ImagePreviewModal src={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
