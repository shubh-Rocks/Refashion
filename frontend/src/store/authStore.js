import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  updateUserFeild: (partialUpdate) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...partialUpdate } : state.user,
    })),
    
  setLoading: (isLoading) => set({ isLoading }),

  logout: () => set({ user: null, isAuthenticated: false }),
}));
