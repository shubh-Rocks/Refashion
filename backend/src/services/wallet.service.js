import prisma from "../configs/prisma.js";
import { razorpay } from "../configs/razorpay.js";
import { walletRepository } from "../repository/wallet.repossitory.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyPaymentSignature } from "../utils/razorpaySignature.js";
import { withLock } from "../utils/redisLock.js";
import {
  getTopupExpiry,
  paiseToPoints,
  REDIS_KEYS,
  REDIS_TTL,
  rupeesToPaise,
  wallet,
} from "../utils/wallet.constants.js";

class WalletService {
  async getWalletPoints(userId) {
    return await walletRepository.getWalletPoints(userId);
  }

  async verifyPayment(userId, body) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    const isValid = verifyPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });
    if (!isValid) {
      throw new ApiError(400, "Invalid payment signature");
    }

    const result = await this.creditService({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      userId,
    });

    return { status: result.status };
  }

  async createOrder(userId, amountInRupees) {
    return withLock(
      REDIS_KEYS.topupLock(userId),
      REDIS_TTL.TOPUP_LOCK_SECONDS,
      async () => {
        const amount = rupeesToPaise(amountInRupees);
        const points = paiseToPoints(amount);
        const expiresAt = getTopupExpiry();

        const walletPoints = await walletRepository.getWalletPoints(userId);

        let order;
        try {
          order = await razorpay.orders.create({
            amount,
            currency: wallet.CURRENCEY,
            receipt: `topup_${Date.now()}_${userId.slice(-8)}`,
            notes: { userId },
          });
        } catch (err) {
          console.error("Razorpay order create failed:", err?.error || err);
          throw new ApiError(502, "Payment service unavailble ,try again");
        }
        await walletRepository.createTopup({
          walletId: walletPoints.id,
          userId,
          amount,
          points,
          razorpayOrderId: order.id,
          status: "CREATED",
          expiresAt,
        });
        return {
          orderId: order.id,
          amount: order.amount,
          keyId: process.env.RAZORPAY_PUBLIC_KEY,
        };
      },
    );
  }

  async creditService({
    razorpayOrderId,
    razorpayPaymentId,
    paidAmount,
    userId,
  }) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const topup = await walletRepository.findTopupByOrderId(
            tx,
            razorpayOrderId,
          );

          if (!topup) {
            throw new ApiError(404, "Topup not found");
          }

          if (userId && topup.userId !== userId) {
            throw new ApiError(403, "Topup is not belong to this user");
          }

          if (paidAmount !== undefined && paidAmount !== topup.amount) {
            throw new ApiError(400, "Amount mismatch");
          }

          const claimed = await walletRepository.claimTopup(
            tx,
            topup.id,
            razorpayPaymentId,
          );

          if (claimed.count === 0) {
            return { status: "ALREADY_PROCESSED" };
          }

          const wallet = await walletRepository.creditPoints(
            tx,
            topup.walletId,
            topup.points,
          );

          await walletRepository.createLedgerEntry(tx, {
            walletId: topup.walletId,
            userId: topup.userId,
            type: "CREDIT",
            source: "TOPUP",
            amount: topup.points,
            balanceAfter: wallet.balance,
            referenceId: topup.id,
            description: `wallet recharge of Rs ${topup.amount / 100}`,
          });

          return { status: "CREDITED", balance: wallet.balance };
        },

        {
          maxWait: 10000,
          timeout: 15000,
        },
      );
    } catch (err) {
      if (err.code === "P2002") return { status: "ALREADY_PROCESSED" };
      throw err;
    }
  }
}

export const walletService = new WalletService();
