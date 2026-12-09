import { Router } from "express";
import { startConversationSchema } from "../validations/chat.validation.js";
import validate from "../middlewares/validate.middleware.js";
import { chatController } from "../controller/chat.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(isAuthenticated, "USER");

router.post(
  "/converstaion",
  validate(startConversationSchema),
  (req, res, next) => chatController.startConversation(req, res, next),
);

router.get("/conversation", (req, res, next) =>
  chatController.getMyconvesation(req, res, next),
);

export default router;
