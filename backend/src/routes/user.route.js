import { Router } from "express";
import { authorize, isAuthenticated } from "../middlewares/auth.middleware.js";
import { userController } from "../controller/user.controller.js";
import { createListingSchema } from "../validations/userListingItem.validation.js";
import validate from "../middlewares/validate.middleware.js";

const router = Router();

router.use(isAuthenticated, authorize("USER"));

router.post(
  "/list-item",
  validate(createListingSchema),
  userController.listItems,
);

export default router;
