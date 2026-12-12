import { chatRepository } from "../repository/chat.repository.js";

class ChatService {
  async startConversation(currentUserId, { recieverId, itemId }) {
    if (currentUserId === recieverId) {
      throw new Error("Cannot start the conversation with yourself");
    }

    const existing = chatRepository.findConversationBetweenUsers(
      currentUserId,
      recieverId,
      itemId || null,
    );

    if (existing) return existing;

    return chatRepository.createConversation({
      participantIds: [currentUserId, recieverId],
      itemId,
    });
  }

  async getMyConversation(userId) {
    return chatRepository.findConversationById(userId);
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
  
}

export const chatService = new ChatService();
