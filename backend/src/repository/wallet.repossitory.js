import prisma from "../configs/prisma.js";

class WalletRepository {
  async getWalletPoints(userId) {
    return await prisma.wallet.upsert({
      where: { userId },
      update: {},
      create: { userId },
      select: {
        id: true,
        balance: true,
      },
    });
  }

  async claimTopup(tx, topupId, razorpayPaymentId) {
    return tx.walletTopup.updateMany({
      where: { id: topupId, status: { in: ["CREATED", "EXPIRED"] } },
      data: { status: "PAID", razorpayPaymentId },
    });
  }

  async findTopupByOrderId(tx, razorpayOrderId) {
    return tx.walletTopup.findUnique({
      where: { razorpayOrderId },
    });
  }

  async creditPoints(tx, walletId, points) {
    return await tx.wallet.update({
      where: { id: walletId },
      data: { balance: { increment: points } },
      select: { balance: true },
    });
  }

  async createLedgerEntry(tx, data) {
    return tx.walletTransaction.create({
      data,
    });
  }

  async createTopup(data) {
    return prisma.walletTopup.create({ data });
  }
}

export const walletRepository = new WalletRepository();
