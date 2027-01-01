import { Router } from "express";
import { authorize, isAuthenticated } from "../middlewares/auth.middleware.js";
import { userController } from "../controller/user.controller.js";
import { createListingSchema } from "../validations/userListingItem.validation.js";
import validate from "../middlewares/validate.middleware.js";
import {
  updatePasswordSchema,
  updateUserDetailsSchema,
  createReportSchema,
} from "../validations/user.validation.js";

const router = Router();

router.use(isAuthenticated, authorize("USER"));

router.post(
  "/list-item",
  validate(createListingSchema),
  userController.listItems,
);

router.patch(
  "/change/user-details",
  validate(updateUserDetailsSchema),
  userController.userDetails,
);

router.post(
  "/reports",
  validate(createReportSchema),
  userController.createReport,
);

router.post("/cart/items", userController.addToCart);

router.patch(
  "/change/password",
  validate(updatePasswordSchema),
  userController.passwordUpdate,
);

router.get("/items/feed", userController.getFeedItems);

router.get("/items/feed/:id", userController.getItemsById);

router.get("/cart/items", userController.getCartItems);

router.get("/wishlist", userController.getWishlist);
router.post("/wishlist/:itemId", userController.addWishlistItem);
router.delete("/wishlist/:itemId", userController.removeWishlistItem);

router.get("/activity", userController.getRecentActivity);

router.get("/dashboard/stats", userController.getDashboardStats);

export default router;
