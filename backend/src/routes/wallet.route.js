import { Router } from "express";
import { walletController } from "../controller/wallet.controller.js";
import { authorize, isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(isAuthenticated, authorize("USER"));

router.get("/points", walletController.walletPoints);
router.post("/topup/order", walletController.createTopup);
router.post("/topup/verify", walletController.verifyTopup);

export default router;
