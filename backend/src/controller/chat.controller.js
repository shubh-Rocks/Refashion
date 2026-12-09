import { chatService } from "../services/chat.service.js";

class ChatController {
  async startConversation(req, res, next) {
    try {
      const userId = req.session.user.id;
      const conversation = await chatService.startConversation(
        userId,
        req.body,
      );
      res.status(200).json({
        message: "Convesation ready",
        conversation,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyconvesation(req, res, next) {
    try {
      const userId = req.session.user.id;
      const conversation = await chatService.getMyConversation(userId);
      res.status(200).json({
        message: "Conversation fetched sucessfully",
        conversation,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const chatController = new ChatController();
