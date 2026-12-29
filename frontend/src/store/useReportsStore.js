import { create } from "zustand";

export const useReportsStore = create((set) => ({
  searchQuery: "",
  selectedStatus: "all",
  sortOrder: "Newest",
  currentPage: 1,
  limit: 10,

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setSelectedStatus: (status) =>
    set({ selectedStatus: status, currentPage: 1 }),
  setSortOrder: (sort) => set({ sortOrder: sort, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),
}));
