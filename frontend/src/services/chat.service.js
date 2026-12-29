import apiClient from "@/lib/apiClient";

const initialsFor = (name = "Member") =>
  name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

export const normalizeConversation = (conversation, currentUserId) => {
  const other = conversation.participants?.find((participant) => participant.userId !== currentUserId)?.user;
  const name = other?.fullname || "Member";
  const lastMessage = conversation.messages?.[0];
  const linkedItem = Array.isArray(conversation.item) ? conversation.item[0] : conversation.item;
  return {
    ...conversation,
    user: { ...other, name, initials: initialsFor(name), handle: "" },
    lastMessage: lastMessage?.content || "No messages yet",
    timestamp: lastMessage?.createdAt ? new Date(lastMessage.createdAt).toLocaleDateString() : "",
    unreadCount: 0,
    item: linkedItem ? { ...linkedItem, image: linkedItem.images?.[0] } : null,
  };
};

export const normalizeMessage = (message, currentUserId) => ({
  ...message,
  text: message.content,
  sender: message.senderId === currentUserId ? "me" : "other",
});

export const chatService = {
  startConversation: async (body) => (await apiClient.post("/chat/conversations", body)).data,
  getConversation: async () => (await apiClient.get("/chat/conversations")).data,
  getMessages: async (conversationId, params) =>
    (await apiClient.get(`/chat/conversations/${conversationId}/messages`, { params })).data,
  sendMessage: async (conversationId, content) =>
    (await apiClient.post(`/chat/conversations/${conversationId}/messages`, { content })).data,
  markRead: async (conversationId) =>
    (await apiClient.patch(`/chat/conversations/${conversationId}/read`)).data,
};
