export const wallet = {
  CURRENCEY: "INR",
  PAISE_PER_RUPEE: 100,
  POINTS_PER_RUPEE: 1,
  MIN_TOPUP_RUPEE: 10,
  MAX_TOPUP_RUPEE: 10000,
  TOPUP_EXPIRY_MINUTES: 30,
};

export const REDIS_TTL = {
  TOPUP_LOCK_SECONDS: 10,
  WEBHOOK_EVENT_SECONDS: 24 * 60 * 60,
};

export const REDIS_KEYS = {
  topupLock: (userId) => `lock:topup:${userId}`,
  webhookEvent: (eventId) => `webhook:event:${eventId}`,
};

export const WEBHOOK_EVENT = {
  PAYMENT_CAPTURE: "payment.created",
  PAYMENT_FAILED: "payment.failed",
};

export const rupeesToPaise = (rupees) => {
  Math.round(rupees * wallet.PAISE_PER_RUPEE);
};

export const paiseToPoints = (paise) => {
  Math.floor(paise / wallet.PAISE_PER_RUPEE) * wallet.POINTS_PER_RUPEE;
};

export const getTopupExpiry = () => {
  new Date(Date.now() + wallet.TOPUP_EXPIRY_MINUTES * 60 * 1000);
};
