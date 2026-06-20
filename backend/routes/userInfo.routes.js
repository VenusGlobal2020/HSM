import express from "express";
import { protect } from "../middlewares/auth.js";

import {
    createUserInfo,
    getMyUserInfo,
    getUserInfoById,
    editUserInfo,
} from "../controllers/userInfo.controller.js";

const router = express.Router();

// CREATE
router.post("/create", protect, createUserInfo);

// FETCH LOGGED IN USER
router.get("/me", protect, getMyUserInfo);

// FETCH BY PARAMS USER ID
router.get("/:id", protect, getUserInfoById);

// EDIT ALLOWED FIELDS
router.patch("/edit", protect, editUserInfo);

export default router;
