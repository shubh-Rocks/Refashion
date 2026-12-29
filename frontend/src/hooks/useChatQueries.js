import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { chatService, normalizeConversation, normalizeMessage } from "@/services/chat.service";

export function useConversations() {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["conversations", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const response = await chatService.getConversation();
      return (response.conversation || []).map((conversation) => normalizeConversation(conversation, userId));
    },
  });
}

export function useMessages(conversationId) {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: ["messages", conversationId],
    enabled: Boolean(conversationId && userId),
    queryFn: async () => {
      const response = await chatService.getMessages(conversationId);
      return (response.message || []).map((message) => normalizeMessage(message, userId));
    },
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: async ({ conversationId, text }) => {
      const response = await chatService.sendMessage(conversationId, text);
      return normalizeMessage(response.data, userId);
    },
    onSuccess: (message, { conversationId }) => {
      queryClient.setQueryData(["messages", conversationId], (old = []) =>
        old.some((entry) => entry.id === message.id) ? old : [...old, message],
      );
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  return useMutation({
    mutationFn: (body) => chatService.startConversation(body),
    onSuccess: (response) => {
      const conversation = normalizeConversation(response.conversation, userId);
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.setQueryData(["conversations", userId], (old = []) =>
        old.some((entry) => entry.id === conversation.id) ? old : [conversation, ...old],
      );
    },
  });
}

export function useMarkConversationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (conversationId) => chatService.markRead(conversationId),
    onSuccess: (_, conversationId) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}
