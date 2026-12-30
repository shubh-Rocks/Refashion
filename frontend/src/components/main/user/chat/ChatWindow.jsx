"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages, useMarkConversationRead } from "@/hooks/useChatQueries";
import { useAuthStore } from "@/store/authStore";
import { connectSocket } from "@/lib/socket";
import { normalizeMessage } from "@/services/chat.service";
import ChatHeader from "./ChatHeader";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";

export default function ChatWindow({ activeConversation }) {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const markConversationRead = useMarkConversationRead();
  const { data: messages = [], isLoading } = useMessages(
    activeConversation?.id,
  );
  const bottomRef = useRef(null);
  const [socketError, setSocketError] = useState("");

  useEffect(() => {
    if (!activeConversation?.id || !userId) return;
    markConversationRead.mutate(activeConversation.id);
    const socket = connectSocket();
    if (!socket) return;
    const conversationId = activeConversation.id;
    let disposed = false;
    const joinRoom = () => {
      socket.emit("join_conversation", conversationId, (result) => {
        if (disposed) return;
        setSocketError(result?.ok ? "" : result?.message || "Could not join this chat.");
      });
    };
    const onNewMessage = (payload) => {
      if (payload.conversationId !== conversationId) return;
      const message = normalizeMessage(payload.message, userId);
      queryClient.setQueryData(["messages", conversationId], (old = []) =>
        old.some((entry) => entry.id === message.id) ? old : [...old, message],
      );
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };
    socket.on("new_message", onNewMessage);
    socket.on("connect", joinRoom);
    socket.on("connect_error", onConnectError);
    if (socket.connected) joinRoom();
    return () => {
      disposed = true;
      socket.emit("leave_conversation", conversationId);
      socket.off("new_message", onNewMessage);
      socket.off("connect", joinRoom);
      socket.off("connect_error", onConnectError);
    };

    function onConnectError(error) {
      setSocketError(error?.message || "Chat connection failed.");
    }
  }, [activeConversation?.id, userId, queryClient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!activeConversation) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-[#6B7265]">
        Select a conversation to start messaging
      </div>
    );
  }

  return (
    <section className="flex-1 flex flex-col bg-[#FAF9F2] min-w-0">
      <ChatHeader conversation={activeConversation} />
      {socketError && (
        <p className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-xs text-amber-800">
          Live chat unavailable: {socketError}. Messages can still be sent and loaded from the server.
        </p>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {isLoading ? (
          <div className="text-sm text-[#6B7265]">Loading messages...</div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput conversationId={activeConversation.id} />
    </section>
  );
}
