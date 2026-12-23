import apiClient from "@/lib/apiClient";

export const userService = {
  changeUserDetail: async ({ fullname, bio, phone }) => {
    const response = await apiClient.patch("/user/change/user-details", {
      fullname,
      bio,
      phone,
    });
    return response;
  },
  changePassword: async (currentPassword, newPassword) => {
    const response = await apiClient.patch("/user/change/password", {
      currentPassword,
      newPassword,
    });
    return response;
  },
  ListItem: async (data) => {
    const response = await apiClient.post("/user/list-item", data);
    return response;
  },
};
