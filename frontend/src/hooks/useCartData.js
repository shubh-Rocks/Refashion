import { userService } from "@/services/user.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetCartItem() {
  return useQuery({
    queryKey: ["cart_item"],
    queryFn: async () => await userService.getCartItems(),
    retry: false,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId) => {
      if (!itemId) throw new Error("itemId is required");
      return await userService.addItemToCart(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart_item"] });
    },
  });
}
