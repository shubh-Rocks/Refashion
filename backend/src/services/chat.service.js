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

 
}

export const chatService = new ChatService();
