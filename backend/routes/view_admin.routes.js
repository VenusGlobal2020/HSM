import express from "express";
import { protect, authorizeRoles } from "../middlewares/auth.js";
import { createViewAdmin, getViewAdmins } from "../controllers/view_admin.controller.js";

const router = express.Router();

// Only admin (and super_admin, for direct provisioning) can create a
// view_admin / Nigrahni account, matching the rest of the role hierarchy.
router.use(protect)
router.post("/create", authorizeRoles("admin", "super_admin"), createViewAdmin);
router.get("/get-view-admins", getViewAdmins)

export default router;
