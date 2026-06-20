import User from "../models/User.js";
import bcrypt from "bcryptjs";

/**
 * Get all super admins
 */
export const getSuperAdmins = async (req, res) => {
  try {
    const superAdmins = await User.find(
      { role: "super_admin" },
      { username: 1 }
    ).sort({ username: 1 });

    res.status(200).json({
      success: true,
      data: superAdmins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get base admins by super admin ID
 */
export const getBaseAdminsBySuper = async (req, res) => {
  try {
    const { superAdminId } = req.params;

    const baseAdmins = await User.find(
      {
        role: "base_admin",
        super_parent: superAdminId
      },
      { username: 1 }
    ).sort({ username: 1 });

    res.status(200).json({
      success: true,
      data: baseAdmins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get admins by base admin ID
 */
export const getAdminsByBase = async (req, res) => {
  try {
    const { baseAdminId } = req.params;

    const admins = await User.find(
      {
        role: "admin",
        base_parent: baseAdminId
      },
      { username: 1 }
    ).sort({ username: 1 });

    res.status(200).json({
      success: true,
      data: admins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


/**
 * Change Password
 * body: { oldPassword, newPassword }
 */
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id; // protect middleware se aata hai
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "पुराना और नया पासवर्ड दोनों आवश्यक हैं"
      });
    }

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User नहीं मिला"
      });
    }

    // Compare old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "पुराना पासवर्ड गलत है"
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.status(200).json({
      success: true,
      message: "पासवर्ड सफलतापूर्वक बदल दिया गया"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

