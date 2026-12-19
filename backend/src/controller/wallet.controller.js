import { walletService } from "../services/wallet.service.js";

class WalletController {
  async walletPoints(req, res, next) {
    try {
      const userId = req.session.user.id;
      const wallet = await walletService.getWalletPoints(userId);
      return res.status(200).json({
        success: true,
        data: { balance: wallet?.balance },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const walletController = new WalletController();
