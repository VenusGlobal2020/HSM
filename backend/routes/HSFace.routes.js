import express from "express";
import { protect, authorizeRoles } from "../middlewares/auth.js";
import { changeHSFaceImage, searchByFace } from "../controllers/HSFace.controller.js";

const router = express.Router();

router.use(protect)
router.post("/search-face", searchByFace);
router.put("/change-photo/:hs_id", authorizeRoles("super_admin"), changeHSFaceImage);

export default router;