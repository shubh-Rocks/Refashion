import apiClient from "@/lib/apiClient";

export const chatService = {
  startConversation: (body) => apiClient.post("/chat/conversations", body),
  getConversation: () => apiClient.get("/chat/conversations"),
  getMessages: (conversationId, params) =>
    apiClient.get(`/chat/conversations/${conversationId}/messages`, { params }),
  sendMessage: (conversationId, content) =>
    apiClient.post(`/chat/conversations/${conversationId}/messages`, {
      content,
    }),
  markRead: (conversationId) =>
    apiClient.patch(`/chat/conversations/${conversationId}/read`),
};
