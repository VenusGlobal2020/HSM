import express from "express";
import { getHsAttendance, markAttendance } from "../controllers/attendance.controller.js";
import { protect } from '../middlewares/auth.js'
import { getMyAttendance, getAttendance } from "../controllers/attendance.controller.js";

const router = express.Router();

router.use(protect)

router.post("/mark-attendance", markAttendance);


// ➤ Fetch attendance created by logged-in user
router.get("/my-attendance", getMyAttendance);
router.get("/get-attendance", getAttendance);
router.get("/hs-attendance/:id", getHsAttendance);

export default router;
