import { Router } from "express";
import { webhookContoller } from "../controller/webhook.controller.js";

const router = Router();

router.post(
  "/razorpay",
  express.raw({ type: "application/json" }),
  (req, res) => webhookContoller.razorpay,
);

export default router;
