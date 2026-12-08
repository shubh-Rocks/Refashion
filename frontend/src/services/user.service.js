import apiClient from "@/lib/apiClient";

export const userService = {
  ListItem: async (data) => {
    const response = await apiClient.post("/user/list-item", data);
    return response;
  },
};
