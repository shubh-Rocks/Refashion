import { walletService } from "../services/wallet.service.js";
import { ApiError } from "../utils/ApiError.js";
import {
  amountAdd,
  verifyTopupSchema,
} from "../validations/wallet.validation.js";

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

  async createTopup(req, res, next) {
    try {
      const userId = req.session.user.id;
      const parsed = amountAdd.safeParse(req.body);
      if (!parsed) throw new ApiError(400, parsed.error.issues[0].message);

      const data = await walletService.createOrder(userId, parsed.data);

      return res.status(201).json({
        message: "Order created",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyTopup(req, res, next) {
    try {
      const userId = req.session.user.id;
      const parsed = verifyTopupSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ApiError(400, parsed.error.issues[0].message);
      }

      const result = await walletService.verifyTopup(userId, parsed.data);
      return res.status(201).json({
        message: "Payment verified",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const walletController = new WalletController();
