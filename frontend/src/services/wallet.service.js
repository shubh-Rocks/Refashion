import apiClient from "@/lib/apiClient";

export const walletService = {
  getWalletPoint: async () => {
    const res = await apiClient.get("/wallet/points");
    return res.data?.data;
  },
  createOrder: async (amount) => {
    const res = await apiClient.post("/wallet/topup/order",{amount});
    return res.data?.data;
  },
  verifyOrder: async (payload) => {
    const res = await apiClient.post("/wallet/topup/verify",payload);
    return res.data?.data;
  },
};
