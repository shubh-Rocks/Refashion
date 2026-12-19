import crypto from "crypto";

function safeCompare(expected, received) {
  if (typeof received !== "string") return false;

  const a = Buffer.from(received, "utf-8");
  const b = Buffer.from(expected, "utf8");

  if (a.length !== b.length) {
    return false;
  }

  return crypto.timingSafeEqual(a, b);
}

export function verifyPaymentSignature({ orderId, PaymentId, signature }) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_PRIVATE_KEY)
    .update(`${orderId}|${PaymentId}`)
    .digest("hex");

  return safeCompare(expected, signature);
}

export function verifyWebhookEvent(rawBody, signature) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  return safeCompare(expected, signature);
}
