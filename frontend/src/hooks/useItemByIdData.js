import { userService } from "@/services/user.service";
import { useQuery } from "@tanstack/react-query";

export const useItemsById = (itemId) => {
  return useQuery({
    queryKey: ["itemDetail", itemId],
    queryFn: async () => await userService.getItemsById(itemId),
    enabled: Boolean(itemId),
  });
};
