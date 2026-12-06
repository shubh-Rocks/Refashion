import { Router } from "express";
import { ratelimitter } from "../middlewares/rateLimitter.js";
import { getUploadAuthController } from "../controller/imageKit.controller.js";
import { authorize, isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(isAuthenticated, authorize("USER"));

router.get("/auth", ratelimitter(8, 60), getUploadAuthController);

export default router;
