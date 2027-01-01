import { userService } from "@/services/user.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const wishlistQueryKey = ["wishlist"];

export function useGetWishlist() {
  return useQuery({
    queryKey: wishlistQueryKey,
    queryFn: userService.getWishlist,
    retry: false,
  });
}

export function useWishlistItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, isWishlisted }) =>
      isWishlisted
        ? userService.removeWishlistItem(itemId)
        : userService.addWishlistItem(itemId),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: wishlistQueryKey });
      queryClient.invalidateQueries({ queryKey: ["feedItems"] });
      queryClient.invalidateQueries({
        queryKey: ["itemDetail", variables.itemId],
      });
    },
  });
}
