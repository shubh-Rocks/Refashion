import apiClient from "@/lib/apiClient";

export const walletService = {
  getWalletPoint: async () => {
    const res = await apiClient.get("/wallet/points");
    return res.data?.data;
  },
};
