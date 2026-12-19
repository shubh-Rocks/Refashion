import { walletRepository } from "../repository/wallet.repossitory.js";

class WalletService {
  async getWalletPoints(userId) {
    return await walletRepository.getWalletPoints(userId);
  }
}

export const walletService = new WalletService();
