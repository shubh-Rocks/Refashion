import { chatRepository } from "../repository/chat.repository.js";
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

  async getMyconvesations(req, res, next) {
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

  async getMessages(req, res, next) {
    try {
      const userId = req.session.user.id;
      const { id } = req.params;
      const { limit, cursor } = req.query;

      const result = await chatRepository.getMessages(id, userId, {
        limit,
        cursor,
      });

      return res.status(200).json({
        message: "Message fetched",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async sendMessage(req, res, next) {
    try {
      const userId = req.session.user.id;
      const { id } = req.params;
      const { content } = req.body;

      const message = await chatService.sendMessage(userId, id, content);

      res.status(201).json({
        messages: "message sent",
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }

  async markRead(req, res, next) {
    try {
      const userId = req.session.user.id;
      const { id } = req.params;
      await chatService.markRead(id, userId);
      res.status(200).json({
        message: "Conversation marked as read",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const chatController = new ChatController();
