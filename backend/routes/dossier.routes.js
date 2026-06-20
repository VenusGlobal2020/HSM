import express from "express";
import { protect } from "../middlewares/auth.js";
import {
    createDossier,
    updateDossier,
    getDossierEditHistory
} from "../controllers/dossier.controller.js";

const router = express.Router();

router.post("/create", protect, createDossier);
router.put("/update/:id", protect, updateDossier);
router.get("/history/:id", protect, getDossierEditHistory);

export default router;
