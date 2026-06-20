import express from "express";
import {protect} from "../middlewares/auth.js"
import { changePassword, getAdminsByBase, getBaseAdminsBySuper, getSuperAdmins } from "../controllers/user.controller.js";

const router = express.Router();

router.use(protect)

router.get("/super-admins", getSuperAdmins);
router.get("/base-admins/:superAdminId", getBaseAdminsBySuper);
router.get("/admins/:baseAdminId", getAdminsByBase);
router.put("/change-password", changePassword);


export default router;
