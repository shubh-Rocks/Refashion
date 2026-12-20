import prisma from "../configs/prisma.js";
import { walletRepository } from "../repository/wallet.repossitory.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyPaymentSignature } from "../utils/razorpaySignature.js";

class WalletService {
  async getWalletPoints(userId) {
    return await walletRepository.getWalletPoints(userId);
  }

  async verifyPayment(userId, body) {
    const { razorpay_Order_Id, razorpay_Payment_Id, razorpay_Signature } = body;

    const isValid = verifyPaymentSignature({
      orderId: razorpay_Order_Id,
      paymentId: razorpay_Payment_Id,
      signature: razorpay_Signature,
    });
    if (!isValid) {
      throw new ApiError(400, "Invalid payment signature");
    }

    const result = await this.creditService(
      orderId,
      paymentId,
      undefined,
      userId,
    );

    return { status: result.status };
  }

  async creditService({
    razorpayOrderId,
    razorpayPaymentId,
    paidAmount,
    userId,
  }) {
    try {
      return await prisma.$transaction(async (tx) => {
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
      });
    } catch (err) {
      if (err.code === "P2002") return { status: "ALREADY_PROCESSED" };
      throw err;
    }
  }
}

export const walletService = new WalletService();
