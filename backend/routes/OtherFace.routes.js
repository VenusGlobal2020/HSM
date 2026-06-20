import express from "express";
import { protect } from "../middlewares/auth.js";
import { searchOtherFacesByImage } from "../controllers/OtherFace.controller.js";

const router = express.Router();

// Only base_admin can create admin

router.use(protect)
router.post("/search-face", protect, searchOtherFacesByImage);

export default router;