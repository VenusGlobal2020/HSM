import express from "express";
import { protect, authorizeRoles } from "../middlewares/auth.js";
import { createAdmin } from "../controllers/admin.controller.js";

const router = express.Router();

// Only base_admin can create admin

router.use(protect)
router.post("/create", authorizeRoles("base_admin"), createAdmin);

export default router;
