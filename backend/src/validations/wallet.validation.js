import z from "zod";
import { wallet } from "../utils/wallet.constants.js";

export const verifyTopupSchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const amountAdd = z.object({
  amount: z.preprocess(
    (val) =>
      val === "" || val === null || val === undefined ? undefined : Number(val),
    z
      .number({
        required_error: "Amount is required",
        invalid_type_error: "Amount must be valid number",
      })
      .int("Amount must be a whole number ")
      .min(10, `Minimum recharge is Rs ${wallet.MIN_TOPUP_RUPEE}`)
      .max(10000, `Amount cannot exceed Rs ${wallet.MAX_TOPUP_RUPEE}`),
  ),
});

export const webhookEnvelopeSchema = z.object({
  event: z.string().min(1),
  payload: z.record(z.string(), z.any()),
});

export const paymentEntitySchema = z.object({
  id: z.string().min(1),
  order_id: z.string().min(1),
  amount: z.number().int(),
});
