"use client";

import { userService } from "@/services/user.service";
import { useQuery } from "@tanstack/react-query";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["user-dashboard-stats"],
    queryFn: () => userService.getDashboardStats(),
    retry: false,
  });
}
