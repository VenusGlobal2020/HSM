import express from "express";
import { protect, authorizeRoles } from "../middlewares/auth.js";
import {
    getNotifyNumbers,
    addNotifyNumber,
    removeNotifyNumber,
} from "../controllers/notifyNumber.controller.js";

const router = express.Router();

// Only the thana (base_admin) manages its own WhatsApp notification list.
router.use(protect, authorizeRoles("base_admin"));

router.get("/", getNotifyNumbers);
router.post("/", addNotifyNumber);
router.delete("/:phone", removeNotifyNumber);

export default router;
