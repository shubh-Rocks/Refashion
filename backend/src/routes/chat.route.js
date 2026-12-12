import { Router } from "express";
import {
  sendMessageSchema,
  startConversationSchema,
} from "../validations/chat.validation.js";
import validate from "../middlewares/validate.middleware.js";
import { chatController } from "../controller/chat.controller.js";
import { authorize, isAuthenticated } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(isAuthenticated, authorize("USER"));

router.post(
  "/converstaions",
  validate(startConversationSchema),
  (req, res, next) => chatController.startConversation(req, res, next),
);

router.get("/conversations", (req, res, next) =>
  chatController.getMyconvesations(req, res, next),
);

router.get("/conversations/:id/messages", (req, res, next) =>
  chatController.getMessages(req, res, next),
);

router.post(
  "/conversations/:id/messages",
  validate(sendMessageSchema),
  (req, res, next) => chatController.sendMessage(req, res, next),
);

router.patch("/conversations/:id/read", (req, res, next) =>
  chatController.markRead(req, res, next),
);

export default router;
