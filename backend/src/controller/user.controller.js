import { userService } from "../services/user.service.js";
import { reportRepository } from "../repository/report.repository.js";
import { activityService } from "../services/activity.service.js";

class UserController {
  async createReport(req, res, next) {
    try {
      const report = await reportRepository.create({
        ...req.body,
        reporterId: req.session.user.id,
      });
      await activityService.record(req.session.user.id, "REPORT_SUBMITTED", {
        reportId: report.id,
        itemId: report.itemId,
      });
      return res.status(201).json({ message: "Report submitted", report });
    } catch (error) {
      next(error);
    }
  }

  async userDetails(req, res, next) {
    const ALLOWED_DETAIL_FIELDS = ["fullname", "bio", "phone", "avatar"];
    try {
      const userId = req.session?.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const body = req.body ?? {};
      const updates = {};

      for (const key of ALLOWED_DETAIL_FIELDS) {
        if (body[key] !== undefined) {
          updates[key] = body[key];
        }
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          message: "At least one profile field must be provided",
        });
      }

      const user = await userService.userDetails(userId, updates);
      await activityService.record(userId, "PROFILE_UPDATED");
      req.session.user = { ...req.session.user, ...user };

      return req.session.save((sessionError) => {
        if (sessionError) return next(sessionError);
        res.status(200).json({
          message: "user detail updated successfully",
          user,
        });
      });
    } catch (error) {
      next(error);
    }
  }

  async passwordUpdate(req, res, next) {
    try {
      const userId = req.session?.user?.id;
      const { currentPassword, newPassword } = req.body ?? {};
      await userService.updatePassword(userId, currentPassword, newPassword);

      return res.status(200).json({
        message: "password updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async listItems(req, res, next) {
    try {
      const userId = req.session?.user?.id;
      const result = await userService.listItem({ ...req.body, userId });
      await activityService.record(userId, "ITEM_LISTED", {
        itemId: result.id,
        title: result.title,
      });

      return res.status(201).json({
        message: "items listed waiting for approval",
      });
    } catch (error) {
      next(error);
    }
  }

  async getFeedItems(req, res, next) {
    try {
      const { limit, cursor, search, category, condition } = req.query;
      const cleanSearch = typeof search === "string" ? search.trim() : "";
      const result = await userService.getItemsForUser({
        userId: req.session.user.id,
        limit,
        cursor,
        search: cleanSearch,
        category: typeof category === "string" ? category : "",
        condition: typeof condition === "string" ? condition : "",
      });
      return res.status(200).json({
        message: "items fetched successfully",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getItemsById(req, res, next) {
    try {
      const { id: itemId } = req.params;
      if (!itemId) {
        const err = new Error("items id not found");
        err.statusCode = 400;
        return next(err);
      }
      const result = await userService.getItemsOfId(
        itemId,
        req.session.user.id,
      );
      return res.status(200).json({
        message: "item fetched sucessfully",
        result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getWishlist(req, res, next) {
    try {
      const wishlist = await userService.getWishlist(req.session.user.id);
      return res.status(200).json({ wishlist });
    } catch (error) {
      next(error);
    }
  }

  async addWishlistItem(req, res, next) {
    try {
      const wishlistItem = await userService.addWishlistItem(
        req.session.user.id,
        req.params.itemId,
      );
      return res.status(201).json({
        message: "Item added to wishlist",
        wishlistItem,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeWishlistItem(req, res, next) {
    try {
      await userService.removeWishlistItem(
        req.session.user.id,
        req.params.itemId,
      );
      return res.status(200).json({ message: "Item removed from wishlist" });
    } catch (error) {
      next(error);
    }
  }

  async getCartItems(req, res, next) {
    try {
      const userId = req.session?.user?.id;
      if (!userId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      const response = await userService.getCartItems(userId);

      return res.status(200).json({
        message: "Items fetched successfully",
        response,
      });
    } catch (error) {
      next(error);
    }
  }

  async getRecentActivity(req, res, next) {
    try {
      const userId = req.session?.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const result = await activityService.getRecent(userId, req.query);
      return res.status(200).json({
        message: "Recent activity fetched successfully",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDashboardStats(req, res, next) {
    try {
      const userId = req.session?.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const stats = await userService.getDashboardStats(userId);
      return res.status(200).json({
        message: "Dashboard stats fetched successfully",
        stats,
      });
    } catch (error) {
      next(error);
    }
  }

  async addToCart(req, res, next) {
    try {
      const userId = req.session?.user?.id;
      if (!userId) {
        res.status(401).json({
          message: "Unauthorized",
        });
      }

      const itemId = req.body.itemId;

      if (!itemId || typeof itemId !== "string") {
        res.status(404).json({
          message: "Valid itemId is required",
        });
      }
      const response = await userService.addToCartItem(userId, itemId);
      await activityService.record(userId, "CART_ITEM_ADDED", {
        itemId,
        title: response?.item?.title,
      });
      return res.status(201).json({
        message: "Item added to your cart",
        response,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
