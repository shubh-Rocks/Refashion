"use client";

import { walletService } from "@/services/wallet.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export function useWalletData() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["wallet-balance"],
    queryFn: () => walletService.getWalletPoint(),
  });

  return {
    query,
  };
}
