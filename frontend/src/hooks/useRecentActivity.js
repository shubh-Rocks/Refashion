"use client";

import { userService } from "@/services/user.service";
import { useQuery } from "@tanstack/react-query";

export function useRecentActivity() {
  return useQuery({
    queryKey: ["user-recent-activity"],
    queryFn: () => userService.getRecentActivity({ limit: 6 }),
    retry: false,
  });
}
