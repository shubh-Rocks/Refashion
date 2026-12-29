import { create } from "zustand";

export const useChatStore = create((set) => ({
  activeConversationId: null,
  searchQuery: "",
  draftMessage: "",

  setActiveConversationId: (id) => set({ activeConversationId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setDraftMessage: (text) => set({ draftMessage: text }),
  clearDraft: () => set({ draftMessage: "" }),
}));
