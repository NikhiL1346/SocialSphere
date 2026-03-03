import express from "express";
import rateLimit from "express-rate-limit";
import { getMe, login, logout, signup } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";

const router = express.Router();

// Brute-force protection: 10 login attempts per 15 minutes
const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 10,
	message: { error: "Too many login attempts. Please try again in 15 minutes." },
	standardHeaders: true,
	legacyHeaders: false,
});

// Spam protection: 5 signups per hour per IP
const signupLimiter = rateLimit({
	windowMs: 60 * 60 * 1000,
	max: 5,
	message: { error: "Too many accounts created from this IP. Please try again later." },
	standardHeaders: true,
	legacyHeaders: false,
});

router.get("/me", protectRoute, getMe);
router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);

export default router;
