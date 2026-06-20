import express from "express";
import { createSuperAdmin, getAllSuperAdmins, getSuperAdminUsers, masterChangeSuperAdminPassword, superAdminChangePassword, updateSuperAdminExpiry } from "../controllers/super_admin.controller.js";
import { protect, masterOnly, authorizeRoles } from "../middlewares/auth.js";

const router = express.Router();

// Only master can create super admins

router.use(protect)
router.post("/create", masterOnly, createSuperAdmin);
router.get("/get-all-users", protect, authorizeRoles("super_admin"), getSuperAdminUsers);
router.get("/get-all", protect, masterOnly, getAllSuperAdmins);
router.put("/update-expiry", protect, masterOnly, updateSuperAdminExpiry);
router.put("/change-password", protect, masterOnly, masterChangeSuperAdminPassword);
router.put("/change-user-password",protect,authorizeRoles("super_admin"),superAdminChangePassword);


export default router;
 