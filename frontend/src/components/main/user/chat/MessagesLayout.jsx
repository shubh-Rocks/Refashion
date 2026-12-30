"use client";

import { useEffect } from "react";
import { useConversations } from "@/hooks/useChatQueries";
import { useChatStore } from "@/store/useChatStore";
import ConversationSidebar from "./ConversationSidebar";
import ChatWindow from "./ChatWindow";

export default function MessagesLayout() {
  const { data: conversations = [], isLoading, isError, error } = useConversations();
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const setActiveConversationId = useChatStore((s) => s.setActiveConversationId);

  useEffect(() => {
    if (conversations.length && !conversations.some((conversation) => conversation.id === activeConversationId)) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId, setActiveConversationId]);

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId,
  );

  return (
    <div className="min-h-screen bg-[#FAF9F2] px-6 py-8 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-widest text-[#4A5244] uppercase">
            INBOX
          </p>
          <h1 className="text-3xl font-extrabold text-[#165B33] mt-1">
            Messages
          </h1>
        </div>

        {/* Main Chat Container */}
        <div className="border border-[#DCD9CD] rounded-xl overflow-hidden flex flex-col md:flex-row h-[76vh] min-h-[540px] bg-[#FAF9F2]">
          <ConversationSidebar
            conversations={conversations}
            isLoading={isLoading}
          />
          {isError ? (
            <div className="flex-1 flex items-center justify-center p-6 text-sm text-red-700">
              {error?.response?.data?.message || "Could not load conversations."}
            </div>
          ) : <ChatWindow activeConversation={activeConversation} />}
        </div>
      </div>
    </div>
  );
}
