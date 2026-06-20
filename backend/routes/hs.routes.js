import express from "express";
import { createHS, exportHS, getAllHS, getHS, getHsLatLong, getSingleHS, updateHsStatus } from "../controllers/hs.controller.js";
import { protect, authorizeRoles } from "../middlewares/auth.js";

const router = express.Router();

router.post("/create", protect, authorizeRoles("base_admin","admin"), createHS);
router.get("/hs-records-list", protect,getHS );
router.get("/hs-records-list-all", protect,getAllHS );
router.get("/hs-detail-page/:id", protect,getSingleHS );
router.get("/lat-long", protect,getHsLatLong );
router.get("/export", protect,exportHS );
router.patch("/status/:id", protect, authorizeRoles("base_admin"), updateHsStatus);

export default router;
