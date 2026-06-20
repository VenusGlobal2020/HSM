import express from "express";
import { protect, authorizeRoles } from "../middlewares/auth.js";
import { createBaseAdmin, getBaseAdminUsers } from "../controllers/base_admin.controller.js";

const router = express.Router();

// super_admin can create base_admin

router.use(protect)
router.post("/create", authorizeRoles("super_admin"), createBaseAdmin);
router.get("/get-all-users", protect, authorizeRoles("base_admin"), getBaseAdminUsers);

export default router;
