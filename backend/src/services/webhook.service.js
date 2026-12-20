import { webhookRepository } from "../repository/webhook.repository.js";
import { ApiError } from "../utils/ApiError.js";
import { clearEventMark, markEventProcessing } from "../utils/redisLock.js";
import { WEBHOOK_EVENT } from "../utils/wallet.constants.js";
import { paymentEntitySchema } from "../validations/wallet.validation.js";
import { walletService } from "./wallet.service.js";

class WebhookService {
  async handleEvent(eventId, eventType, payload) {
    const isNew = await markEventProcessing(eventId);
    if (!isNew) return { status: "DUPLICATE" };

    try {
      try {
        await webhookRepository.createEvent({
          eventId,
          eventType,
          payload,
          status: "RECEIVED",
        });
      } catch (err) {
        if (err.code !== "P2002") throw err;

        const exisiting = await webhookRepository.findEventById(eventId);

        if (exisiting?.status === "PROCESSED") return { status: "DUPLICATE" };
      }

      let result;
      switch (eventType) {
        case WEBHOOK_EVENT.PAYMENT_CAPTURE: {
          const parsed = paymentEntitySchema.safeParse(
            payload?.payment?.entity,
          );
          if (!parsed) {
            throw new ApiError(400, "Invalid payment payload");
          }
          const { id, order_id, amount } = parsed.data;

          const credit = await walletService.creditService({
            razorpayOrderId: order_id,
            razorpayPaymentId: id,
            paidAmount: amount,
            undefined,
          });

          result = { status: "PROCESSED", credit: credit.status };
          break;
        }

        case WEBHOOK_EVENT.PAYMENT_FAILED: {
          result = { status: "PROCESSED" };
          break;
        }

        default: {
          result = { status: "IGNORED" };
        }
      }

      await webhookRepository.markedProcessed(eventId);
      return result;
    } catch (err) {
      await webhookRepository.markedFailed(eventId).catch(() => {});

      if (err.isOperational) {
        console.error(`Webhook &{eventId} error:`, err.message);
        return { status: "IGNORED", reason: err.message };
      }

      await clearEventMark(eventId);
      throw err;
    }
  }
}

export const webhookService = new WebhookService();
