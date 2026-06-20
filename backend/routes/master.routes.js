import express from "express";
import { protect, authorizeRoles } from "../middlewares/auth.js";
import { getAllUsersExceptMaster } from "../controllers/master.controller.js";

const router = express.Router();

// Only base_admin can create admin

router.use(protect)
router.get("/get-all-users",protect ,authorizeRoles("master","master_admin"),getAllUsersExceptMaster );

export default router;