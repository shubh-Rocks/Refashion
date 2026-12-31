import passport from "passport";
import { authController } from "../controller/auth.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { ratelimitter } from "../middlewares/rateLimitter.js";
import validate from "../middlewares/validate.middleware.js";
import {
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyOtpSchema,
} from "../validations/auth.validation.js";
import express from "express";

const router = express.Router();
const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
  }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${frontendUrl}/login?error=google_failed`,
  }),
  (req, res) => {
    req.session.user = {
      id: req.user.id,
      fullname: req.user.fullname,
      email: req.user.email,
      role: req.user.role,
      points: req.user.points,
      avatar: req.user.avatar,
    };
    req.session.save((saveError) => {
      if (saveError) {
        console.error("Failed to save OAuth session:", saveError);
        return res.redirect(`${frontendUrl}/login?error=session_error`);
      }
      res.redirect(`${frontendUrl}/callback`);
    });
  },
);

router.post(
  "/register",
  ratelimitter(5, 60),
  validate(registerSchema),
  authController.register,
);
router.post(
  "/verify-otp",
  ratelimitter(5, 60),
  validate(verifyOtpSchema),
  authController.verifyOtp,
);
router.post(
  "/login",
  ratelimitter(5, 60),
  validate(loginSchema),
  authController.login,
);
router.post(
  "/resend-otp",
  ratelimitter(3, 60),
  validate(resendOtpSchema),
  authController.resendOtp,
);
router.post("/logout", isAuthenticated, authController.logout);

router.get(
  "/get",
  (req, res, next) => {
    res.set("Cache-Control", "no-store, private");
    delete req.headers["if-none-match"];
    delete req.headers["if-modified-since"];
    next();
  },
  isAuthenticated,
  authController.getMe,
);

export default router;
