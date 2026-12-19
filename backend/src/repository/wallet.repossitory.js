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
}

export const walletRepository = new WalletRepository();
