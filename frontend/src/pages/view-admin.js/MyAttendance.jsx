import React, { useEffect, useState } from "react";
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
  MapPin
} from "lucide-react";
import { api } from "../../utils/api";

export default function MyAttendancePage() {
  const [records, setRecords] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async (page = pagination.page) => {
    setLoading(true);
    try {
      // Simulated API call - replace with actual API
      // await new Promise(resolve => setTimeout(resolve, 800));
      const res = await api.get(`/attendance/my-attendance?page=${page}&limit=${pagination.limit}&search=${search}`);


      setRecords(res.data.data || []);
      setPagination({
        page: res.data.page,
        limit: res.data.limit,
        total: res.data.total,
        totalPages: res.data.totalPages
      });
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Failed to fetch attendance records");
    }
    setLoading(false);
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchAttendance(1);
    setSearch("")
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: newPage }));
      fetchAttendance(newPage);
    }
  };

  const getStatusBadge = (status, label1, label2) => {
    return (
      <div className="flex items-center gap-2">
        {status ? (
          <>
            <CheckCircle size={16} className="text-green-600" />
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
              {label1}
            </span>
          </>
        ) : (
          <>
            <XCircle size={16} className="text-red-600" />
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
              {label2}
            </span>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-orange-500 to-orange-600 flex items-center justify-center">
              <Users className="text-white" size={24} />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-ink-50">
              Attendance <span className="text-orange-500">Records</span>
            </h1>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white dark:bg-ink-900 shadow-2xl rounded-3xl overflow-hidden">
          {/* Search and Filter Bar */}
          <div className="p-6 bg-linear-to-r from-orange-500 to-orange-600">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search size={20} className="absolute top-1/2 -translate-y-1/2 left-4 text-gray-400 dark:text-ink-500" />
                <input
                  type="text"
                  placeholder="Search by name, HS number, or P number..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-transparent rounded-2xl focus:border-white focus:outline-none transition-all bg-white dark:bg-ink-900"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>

              <button
                onClick={handleSearch}
                disabled={loading}
                className="px-6 py-3 bg-white dark:bg-ink-900 text-orange-600 dark:text-accent-400 rounded-2xl font-semibold hover:bg-orange-50 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg whitespace-nowrap disabled:opacity-50"
              >
                <Search size={18} />
                <span className="hidden sm:inline">Search</span>
              </button>


            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500">
                <p className="text-sm opacity-90">Total Records</p>
                <p className="text-2xl font-bold">{pagination.total}</p>
              </div>
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500">
                <p className="text-sm opacity-90">Current Page</p>
                <p className="text-2xl font-bold">{pagination.page} / {pagination.totalPages}</p>
              </div>
              <div className="bg-white dark:bg-ink-900 bg-opacity-20 backdrop-blur-sm rounded-2xl p-4 text-orange-500">
                <p className="text-sm opacity-90">Present Attendances</p>
                <p className="text-2xl font-bold">{records.filter(r => r.hs_present).length}</p>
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
              <div className="flex flex-col items-center justify-center py-20">
                <Users className="text-gray-300 mb-4" size={64} />
                <p className="text-gray-500 dark:text-ink-400 font-semibold text-lg">No Attendance Records Found</p>
                <p className="text-gray-400 dark:text-ink-500 text-sm mt-2">Try adjusting your search criteria</p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-hidden rounded-2xl border-2 border-gray-200 dark:border-ink-800">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-linear-to-r from-orange-500 to-orange-600 text-white">
                        <tr>
                          <th className="px-6 py-4 text-left font-semibold">Officer Details</th>
                          <th className="px-6 py-4 text-left font-semibold">HS Number</th>
                          <th className="px-6 py-4 text-left font-semibold">HS Status</th>
                          <th className="px-6 py-4 text-center font-semibold">Location</th>
                          <th className="px-6 py-4 text-center font-semibold">Images</th>
                          <th className="px-6 py-4 text-left font-semibold">Date & Time</th>
                          <th className="px-6 py-4 text-center font-semibold">Remark</th>
                        </tr>
                      </thead>

                      <tbody className="bg-white dark:bg-ink-900 divide-y divide-gray-200 dark:divide-ink-800">
                        {records.map((item, idx) => (
                          <tr
                            key={item._id}
                            className="hover:bg-orange-50 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-semibold text-gray-800 dark:text-ink-100">{item.name}</p>
                                <p className="text-sm text-gray-500 dark:text-ink-400">P No: {item.pno}</p>
                              </div>
                            </td>

                            <td className="px-6 py-4">
                              <span className="px-3 py-1 bg-orange-100 dark:bg-accent-900/30 text-orange-700 dark:text-accent-300 rounded-full text-sm font-semibold">
                                {item.hs_no}
                              </span>
                            </td>

                            <td className="px-6 py-4">
                              {getStatusBadge(item.hs_present, "Present", "Not Present")}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-xs text-orange-600 dark:text-accent-400">
                              <MapPin size={18} className="text-orange-400 mx-auto mb-2" />
                              {`${item.lat.toFixed(4)},${item.long.toFixed(4)}`}
                            </td>

                            <td className="px-1 py-4 min-w-[100px]">
                              <div className="flex gap-2 justify-center">
                                {item.officer_img_url && (
                                  <div className="relative group">
                                    <img
                                      src={item.officer_img_url}
                                      onClick={() => setPreviewImage(item.officer_img_url)}
                                      className="w-14 h-14 rounded-xl object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40 hover:border-orange-500 transition-all transform hover:scale-110"
                                      alt="officer"
                                    />
                                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                      Officer
                                    </div>
                                  </div>
                                )}
                                {item.hs_img_url && (
                                  <div className="relative group">
                                    <img
                                      src={item.hs_img_url}
                                      onClick={() => setPreviewImage(item.hs_img_url)}
                                      className="w-14 h-14 rounded-xl object-cover cursor-pointer border-2 border-green-300 hover:border-green-500 transition-all transform hover:scale-110"
                                      alt="hs"
                                    />
                                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                      HS
                                    </div>
                                  </div>
                                )}
                                {!item.officer_img_url && !item.hs_img_url && (
                                  <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                )}
                              </div>
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-gray-600 dark:text-ink-300">
                                <Calendar size={14} className="text-orange-500" />
                                <div>
                                  <p className="text-sm font-medium">
                                    {new Date(item.createdAt).toLocaleDateString()}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-ink-400">
                                    {new Date(item.createdAt).toLocaleTimeString()}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 ">
                              <span className="px-3 py-1  text-orange-700 dark:text-accent-300 rounded-full text-sm font-semibold">
                                {item?.text ? item?.text : "-"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden space-y-4">
                  {records.map((item) => (
                    <div
                      key={item._id}
                      className="bg-linear-to-br from-white to-orange-50 rounded-2xl p-5 border-2 border-orange-200 dark:border-ink-800 shadow-md hover:shadow-lg transition-all"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800 dark:text-ink-100 text-lg mb-1">{item.name}</h3>
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-1 bg-orange-100 dark:bg-accent-900/30 text-orange-700 dark:text-accent-300 rounded-lg text-xs font-semibold">
                              {item.hs_no}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-ink-800 text-gray-700 dark:text-ink-200 rounded-lg text-xs">
                              P: {item.pno}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status Badges */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-ink-300">HS Status:</span>
                          {getStatusBadge(item.hs_present, "Present", "Not Present")}
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-sm text-gray-600 dark:text-ink-300">Location:</span>
                          {`${item.lat.toFixed(4)},${item.long.toFixed(4)}`}
                        </div>
                      </div>

                      {/* {Remark} */}
                      <div className="w-full  text-xs flex gap-2 items-center justify-between mb-3">
                        <p className="text-sm text-gray-500 dark:text-ink-400 shrink-0">Remark : </p>
                        <span> {item?.text ? item?.text : "-"} </span>
                      </div>

                      {/* Images */}
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-sm font-semibold text-gray-700 dark:text-ink-200">Images:</span>
                        <div className="flex gap-2">
                          {item.officer_img_url && (
                            <img
                              src={item.officer_img_url}
                              onClick={() => setPreviewImage(item.officer_img_url)}
                              className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-orange-300 dark:border-accent-900/40"
                              alt="officer"
                            />
                          )}
                          {item.hs_img_url && (
                            <img
                              src={item.hs_img_url}
                              onClick={() => setPreviewImage(item.hs_img_url)}
                              className="w-12 h-12 rounded-lg object-cover cursor-pointer border-2 border-green-300"
                              alt="hs"
                            />
                          )}
                        </div>
                      </div>

                      {/* Date */}
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-ink-400 pt-3 border-t border-orange-200 dark:border-ink-800">
                        <Calendar size={14} className="text-orange-500" />
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t-2 border-gray-200 dark:border-ink-800">
                    <p className="text-sm text-gray-600 dark:text-ink-300">
                      Showing <span className="font-semibold text-orange-600 dark:text-accent-400">{((pagination.page - 1) * pagination.limit) + 1}</span> to{" "}
                      <span className="font-semibold text-orange-600 dark:text-accent-400">
                        {Math.min(pagination.page * pagination.limit, pagination.total)}
                      </span>{" "}
                      of <span className="font-semibold text-orange-600 dark:text-accent-400">{pagination.total}</span> records
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className="p-2 rounded-xl border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronLeft size={20} className="text-gray-600 dark:text-ink-300" />
                      </button>

                      <div className="flex gap-2">
                        {[...Array(pagination.totalPages)].map((_, idx) => {
                          const pageNum = idx + 1;
                          if (
                            pageNum === 1 ||
                            pageNum === pagination.totalPages ||
                            (pageNum >= pagination.page - 1 && pageNum <= pagination.page + 1)
                          ) {
                            return (
                              <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-10 h-10 rounded-xl font-semibold transition-all ${pagination.page === pageNum
                                  ? "bg-linear-to-r from-orange-500 to-orange-600 text-white shadow-lg"
                                  : "border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 text-gray-600 dark:text-ink-300"
                                  }`}
                              >
                                {pageNum}
                              </button>
                            );
                          } else if (
                            pageNum === pagination.page - 2 ||
                            pageNum === pagination.page + 2
                          ) {
                            return <span key={pageNum} className="px-2 text-gray-400 dark:text-ink-500">...</span>;
                          }
                          return null;
                        })}
                      </div>

                      <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.totalPages}
                        className="p-2 rounded-xl border-2 border-gray-200 dark:border-ink-800 hover:border-orange-500 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronRight size={20} className="text-gray-600 dark:text-ink-300" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* IMAGE PREVIEW MODAL */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-150 p-4 animate-fadeIn"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-orange-500 transition-colors"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              src={previewImage}
              className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl border-4 border-white"
              alt="preview"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
