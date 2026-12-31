import { chatRepository } from "../repository/chat.repository.js";
import { userRepository } from "../repository/user.repository.js";
import { activityService } from "./activity.service.js";

class ChatService {
  async startConversation(currentUserId, { receiverId, itemId }) {
    if (currentUserId === receiverId) {
      throw new Error("Cannot start the conversation with yourself");
    }

    const idCheck = await userRepository.findById(receiverId);
    if (!idCheck) throw new Error("Receiver user not found");

    const existing = await chatRepository.findConversationBetweenUsers(
      currentUserId,
      receiverId,
      itemId || null,
    );

    if (existing) return existing;

    return chatRepository.createConversation({
      participantIds: [currentUserId, receiverId],
      itemId,
    });
  }

  async getMyConversation(userId) {
    return chatRepository.findUserConversation(userId);
  }

  async getMessages(conversationId, userId, { limit = 30, cursor } = {}) {
    const isPart = await chatRepository.isParticipants(conversationId, userId);

    if (!isPart) throw new Error("Not a participant of this conversation");

    const limitNum = Math.min(50, Math.max(1, Number(limit) || 30));

    const rows = await chatRepository.findMessagesCursor(conversationId, {
      limit: limitNum,
      cursor: cursor || undefined,
    });

    let nextCursor = null;
    if (rows.length > limitNum) {
      const nextItem = rows.pop();
      nextCursor = nextItem.id;
    }

    const message = rows.reverse();
    return {
      message,
      nextCursor,
    };
  }

  async sendMessage(conversationId, senderId, content) {
    const isPart = await chatRepository.isParticipants(
      conversationId,
      senderId,
    );

    if (!isPart) throw new Error("Not a participant of this conversation");

    const message = await chatRepository.creatMessage({
      conversationId,
      senderId,
      content,
    });

    await chatRepository.touchConversation(conversationId);
    await activityService.record(senderId, "MESSAGE_SENT", { conversationId });

    return message;
  }

  async markRead(conversationId, userId) {
    const isPart = await chatRepository.isParticipants(conversationId, userId);

    if (!isPart) throw new Error("Not a participant of this conversation");
    return await chatRepository.markRead(conversationId, userId);
  }

  async assertParticipant(conversationId, userId) {
    return chatRepository.isParticipants(conversationId, userId);
  }

  async getConversationParticipantIds(conversationId) {
    const participants = await chatRepository.findParticipantUserIds(conversationId);
    return participants.map((participant) => participant.userId);
  }
}

export const chatService = new ChatService();
