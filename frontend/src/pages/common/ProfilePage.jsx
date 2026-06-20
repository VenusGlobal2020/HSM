import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Edit2, Save, X, Camera, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { userInfo, setUserInfo } = useAuth()

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Password modal states
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isPassLoading, setIsPassLoading] = useState(false);

  if (!userInfo) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-ink-500 dark:text-ink-400">
        Loading profile...
      </div>
    );
  }

  // Change password function
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) {
      toast.error('Both fields are required');
      return;
    }

    setIsPassLoading(true);
    try {
      const response = await api.put('/users/change-password', {
        oldPassword,
        newPassword
      });

      if (response.data.success) {
        toast.success('Password changed successfully!');
        setOldPassword('');
        setNewPassword('');
        setIsPassModalOpen(false);
      } else {
        toast.error(response.data.message || 'Failed to change password');
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsPassLoading(false);
    }
  };

  const handleEdit = () => {
    setEditData({
      email: userInfo.email,
      phone: userInfo.phone
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({});
    setImagePreview(null);
    setImageFile(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);


    //  Real API implementation:
    try {
      const formData = new FormData();
      if (editData.email) formData.append('email', editData.email);
      if (editData.phone) formData.append('phone', editData.phone);
      if (imageFile) formData.append('img', imageFile);

      const response = await api.patch(
        `/user-info/edit`,
        formData
      );

      if (response.data.success) {
        setUserInfo(response.data.data);
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      }
    } catch (error) {
      console.log(error)
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }

  };

  return (
    <div className="min-h-screen bg-paper-50 dark:bg-ink-950 py-8 px-4 sm:px-6 lg:px-8">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-ink-100 mb-2">
            My Profile
          </h1>
          <p className="text-gray-600 dark:text-ink-300">Manage your personal information</p>
        </div>

        {/* Profile Card */}
        <motion.div
          layout
          className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Banner */}
          <div className="h-32 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 relative">
            <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-100 dark:bg-ink-800 overflow-hidden shadow-lg">
                  {(imagePreview || userInfo.img_url) ? (
                    <img
                      src={imagePreview || userInfo.img_url}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-400 to-orange-600">
                      <User className="w-16 h-16 text-white" />
                    </div>
                  )}
                </div>

                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-orange-500 hover:bg-orange-600 text-white rounded-full p-2 cursor-pointer shadow-lg transition-colors">
                    <Camera className="w-5 h-5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="pt-20 px-6 pb-8">
            {/* Name */}
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-ink-100 mb-1">
                {userInfo.name}
              </h2>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-3 mb-8 sm:flex-row flex-col">
              <AnimatePresence mode="wait">
                {!isEditing ? (
                  <motion.button
                    key="edit"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={handleEdit}
                    className="flex  items-center gap-2 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors shadow-md"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Profile
                  </motion.button>
                ) : (
                  <motion.div
                    key="actions"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex gap-3 "
                  >
                    <button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white rounded-lg font-medium transition-colors shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      {isLoading ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-6 py-2.5 bg-gray-200 dark:bg-ink-700 hover:bg-gray-300 disabled:bg-gray-100 text-gray-700 dark:text-ink-200 rounded-lg font-medium transition-colors shadow-md"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* Change Password Button */}
              <button
                onClick={() => setIsPassModalOpen(true)}
                className="flex items-center gap-2 px-6 py-2.5 bg-gray-200 dark:bg-ink-700 hover:bg-gray-300 text-gray-700 dark:text-ink-200 rounded-lg font-medium transition-colors shadow-md"
              >
                <Key className="w-4 h-4" />
                Change Password
              </button>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <motion.div
                layout
                className="bg-orange-50 dark:bg-ink-950 rounded-xl p-5 border border-orange-100 dark:border-ink-800"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-accent-900/30 rounded-lg">
                    <Mail className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-600 dark:text-ink-300 mb-1">Email</p>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editData.email}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                        className="w-full px-3 py-2 bg-white dark:bg-ink-900 border border-orange-200 dark:border-ink-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-800 dark:text-ink-100"
                      />
                    ) : (
                      <p className="text-gray-800 dark:text-ink-100 font-medium break-words">{userInfo.email}</p>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Phone */}
              <motion.div
                layout
                className="bg-orange-50 dark:bg-ink-950 rounded-xl p-5 border border-orange-100 dark:border-ink-800"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-accent-900/30 rounded-lg">
                    <Phone className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-600 dark:text-ink-300 mb-1">Phone</p>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editData.phone}
                        onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                        className="w-full px-3 py-2 bg-white dark:bg-ink-900 border border-orange-200 dark:border-ink-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-gray-800 dark:text-ink-100"
                      />
                    ) : (
                      <p className="text-gray-800 dark:text-ink-100 font-medium">{userInfo.phone}</p>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Address */}
              <motion.div
                layout
                className="bg-orange-50 dark:bg-ink-950 rounded-xl p-5 border border-orange-100 dark:border-ink-800 md:col-span-2"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-orange-100 dark:bg-accent-900/30 rounded-lg">
                    <MapPin className="w-5 h-5 text-orange-600 dark:text-accent-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-600 dark:text-ink-300 mb-1">Address</p>
                    <p className="text-gray-800 dark:text-ink-100 font-medium break-words">
                      {userInfo.address}
                    </p>
                    <p className="text-gray-600 dark:text-ink-300 text-sm mt-1">
                      Pincode: {userInfo.pincode}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
      {/* Change Password Modal */}
      <AnimatePresence>
        {isPassModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-150"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white dark:bg-ink-900 rounded-xl shadow-xl p-6 w-full max-w-md relative"
            >
              <h2 className="text-xl font-bold mb-4">Change Password</h2>
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Old Password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-ink-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <input
                  type="text"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-ink-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    onClick={() => setIsPassModalOpen(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-ink-700 hover:bg-gray-300 text-gray-700 dark:text-ink-200 rounded-lg"
                    disabled={isPassLoading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleChangePassword}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg"
                    disabled={isPassLoading}
                  >
                    {isPassLoading ? 'Saving...' : 'Submit'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}