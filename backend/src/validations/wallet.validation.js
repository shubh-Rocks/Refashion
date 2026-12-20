import z from "zod";

export const verifyTopupSchema = z.object({
  razorpay_order_Id: z.string().min(1),
  razorpay_Payment_Id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});
