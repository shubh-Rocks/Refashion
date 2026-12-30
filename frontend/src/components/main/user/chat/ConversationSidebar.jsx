"use client";

import { Search } from "lucide-react";
import { useChatStore } from "@/store/useChatStore";
import ConversationItem from "./ConversationItem";

export default function ConversationSidebar({ conversations = [], isLoading }) {
  const {
    activeConversationId,
    setActiveConversationId,
    searchQuery,
    setSearchQuery,
  } = useChatStore();

  const filteredConversations = conversations.filter(
    (c) =>
      (c.user?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.lastMessage || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <aside className="w-full md:w-[340px] lg:w-[360px] border-r border-[#E5E3D8] flex flex-col bg-[#FAF9F2]">
      {/* Search Bar */}
      <div className="p-4 border-b border-[#E5E3D8]">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7265] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search"
            className="w-full pl-10 pr-4 py-2 bg-[#FCFBF7] border border-[#DCD9CD] rounded-lg text-sm text-[#1F291E] placeholder-[#7A8273] focus:outline-none focus:border-[#165B33]"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-6 text-sm text-[#6B7265]">Loading chats...</div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-6 text-sm text-[#6B7265]">
            No conversations found.
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              isActive={conversation.id === activeConversationId}
              onSelect={() => setActiveConversationId(conversation.id)}
            />
          ))
        )}
      </div>
    </aside>
  );
}
