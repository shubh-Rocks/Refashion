"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useChatStore } from "@/store/useChatStore";
import { useSendMessage } from "@/hooks/useChatQueries";

export default function MessageInput({ conversationId }) {
  const { draftMessage, setDraftMessage, clearDraft } = useChatStore();
  const { mutateAsync: sendMessage, isPending } = useSendMessage();
  const [sendError, setSendError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = draftMessage.trim();
    if (!trimmed || !conversationId || isPending) return;

    setSendError("");
    try {
      await sendMessage({ conversationId, text: trimmed });
      clearDraft();
    } catch (error) {
      setSendError(error.message || "Message could not be sent.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 border-t border-[#E5E3D8] bg-[#FAF9F2] flex items-center gap-3"
    >
      {sendError && <p className="text-xs text-red-600">{sendError}</p>}
      <input
        type="text"
        value={draftMessage}
        onChange={(e) => setDraftMessage(e.target.value)}
        placeholder="Write a message..."
        className="flex-1 px-4 py-2.5 bg-[#FCFBF7] border border-[#DCD9CD] rounded-lg text-sm text-[#1F291E] placeholder-[#7A8273] focus:outline-none focus:border-[#165B33]"
      />
      <button
        type="submit"
        disabled={!draftMessage.trim() || isPending}
        aria-label="Send message"
        className="w-10 h-10 rounded-lg bg-[#165B33] hover:bg-[#114828] disabled:opacity-60 text-white flex items-center justify-center transition-colors shrink-0"
      >
        <Send className="w-4 h-4" />
      </button>
    </form>
  );
}
