"use client";

import { loadRayzorpayScript } from "@/lib/razorpay";
import { walletService } from "@/services/wallet.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useWalletData() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["wallet-balance"],
    queryFn: () => walletService.getWalletPoint(),
  });

  const addPointsMutation = useMutation({
    mutationFn: async (rupees) => {
      const loaded = await loadRayzorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Razorpay not loaded, please check your internet");
      }

      const { orderId, amount, keyId } =
        await walletService.createOrder(rupees);

      return new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: keyId,
          order_id: orderId,
          amount,
          currency: "INR",
          name: "Refashion",
          description: "Add points to the wallet",
          handler: async (response) => {
            try {
              await walletService.verifyOrder({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              resolve("PAID");
            } catch {
              resolve("PENDING");
            }
          },
          modal: {
            ondismiss: () => reject(new Error("Payment cancelled")),
          },
        });

        rzp.on("payment.failed", (resp) => {
          reject(new Error(resp.error?.description || "Payment failed"));
        });

        rzp.open();
      });
    },

    onSuccess: (status) => {
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });

      if (status === "PENDING") {
        let tries = 0;
        const timer = setInterval(() => {
          queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
          tries += 1;
          if (tries >= 5) clearInterval(timer);
        }, 3000);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
    },
  });

  return {
    query,
    addPointsMutation,
  };
}
