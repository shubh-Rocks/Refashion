import Razorpay from "razorpay";

if (!process.env.RAZORPAY_PUBLIC_KEY || !process.env.RAZORPAY_PRIVATE_KEY) {
  throw new Error("Razorpay keys are missing in .env");
}

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_PUBLIC_KEY,
  key_secret: process.env.RAZORPAY_PRIVATE_KEY,
});
