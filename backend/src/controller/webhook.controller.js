import { webhookService } from "../services/webhook.service.js";
import { verifyPaymentSignature } from "../utils/razorpaySignature.js";
import { webhookEnvelopeSchema } from "../validations/wallet.validation.js";

class WebhookController {
  async razorpay(req, res) {
    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.header["x-razorpay-event-id"];
    const rawbody = req.body;

    if (!Buffer.isBuffer(rawbody)) {
      console.error("Webhook raw body is missing");
      return res.status(400).json({ message: "invalid request" });
    }

    if (!signature || !verifyPaymentSignature(rawbody, signature)) {
      return res.status(400).json({
        message: "Invalid signature",
      });
    }
    if (!eventId) {
      return res.status(400).json({
        message: "Event id is missing",
      });
    }

    let event;
    try {
      event = JSON.parse(rawbody.toString("utf8"));
    } catch {
      return res.status(400).json({
        message: "Invalid JSON",
      });
    }

    const parsed = webhookEnvelopeSchema.safeParse(event);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid payload",
      });
    }

    try {
      const result = await webhookService.handleEvent({
        eventId,
        eventType: parsed.data.event,
        payload: parsed.data.payload,
      });
      res.status(200).json({
        status: result.status,
      });
    } catch (error) {
      console.error("Webhook temporary error:", err);
      return res.status(500).json({ message: "Temporary error ,retry" });
    }
  }
}

export const webhookContoller = new WebhookController();
