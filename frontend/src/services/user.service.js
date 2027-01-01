import apiClient from "@/lib/apiClient";

export const userService = {
  createReport: async (data) => {
    const response = await apiClient.post("/user/reports", data);
    return response.data;
  },
  changeUserDetail: async (payload) => {
    const response = await apiClient.patch("/user/change/user-details", {
      fullname: payload.fullname,
      bio: payload.bio,
      phone: payload.phone,
      avatar: payload.avatar,
    });
    return response;
  },
  changePassword: async (payload) => {
    const response = await apiClient.patch("/user/change/password", {
      currentPassword: payload.currentPassword,
      newPassword: payload.newPassword,
    });
    return response;
  },
  ListItem: async (data) => {
    const response = await apiClient.post("/user/list-item", data);
    return response;
  },

  getItems: async (filters = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(filters).filter(
        ([, value]) => value !== undefined && value !== null && value !== "",
      ),
    );
    const params = new URLSearchParams(cleaned);
    const query = params.toString();
    const url = query ? `/user/items/feed?${query}` : "/user/items/feed";
    const response = await apiClient.get(url);
    return response.data;
  },

  getItemsById: async (itemId) => {
    if (!itemId) {
      throw new Error("itemId is required");
    }
    const response = await apiClient.get(`/user/items/feed/${itemId}`);
    return response.data;
  },

  getCartItems: async () => {
    const response = await apiClient.get("/user/cart/items");
    return response.data;
  },

  getWishlist: async () => {
    const response = await apiClient.get("/user/wishlist");
    return response.data;
  },

  addWishlistItem: async (itemId) => {
    const response = await apiClient.post(`/user/wishlist/${itemId}`);
    return response.data;
  },

  removeWishlistItem: async (itemId) => {
    const response = await apiClient.delete(`/user/wishlist/${itemId}`);
    return response.data;
  },

  getRecentActivity: async (params = {}) => {
    const response = await apiClient.get("/user/activity", { params });
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await apiClient.get("/user/dashboard/stats");
    return response.data;
  },

  addItemToCart: async (itemId) => {
    if (!itemId) {
      throw new Error("ItemId is required");
    }
    const response = await apiClient.post("/user/cart/items", { itemId });
    response.data;
  },
};
