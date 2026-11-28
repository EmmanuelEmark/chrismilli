import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  loginAdmin,
  getAdminProfile
} from "../controllers/authController";

import {
  protectAdmin
} from "../middleware/authMiddleware";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Try again later."
  }
});

router.post(
  "/login",
  loginLimiter,
  loginAdmin
);

router.get(
  "/me",
  protectAdmin,
  getAdminProfile
);

export default router;