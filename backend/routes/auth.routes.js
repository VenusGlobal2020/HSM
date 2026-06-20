import express from "express";
import { login, logout, getMe } from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// LOGIN / LOGOUT
router.post("/login", login);
router.post("/logout", logout);

// SESSION CHECK - used by the frontend to rehydrate the logged-in user
// on page load / refresh.
router.get("/me", protect, getMe);

export default router;
