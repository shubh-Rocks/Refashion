import express, { Router } from "express";
import { webhookContoller } from "../controller/webhook.controller.js";

const router = Router();

router.post(
  "/razorpay",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      await webhookContoller.razorpay(req, res);
    } catch (err) {
      console.error("Webhook unexpected error", err);
      if (!res.headersSent) {
        res.json({ message: "Temporary error,retry" });
      }
    }
  },
);

export default router;
