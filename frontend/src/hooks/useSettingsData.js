import { userService } from "@/services/user.service";
import { useAuthStore } from "@/store/authStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useSettings() {
  const updateUserFeilds = useAuthStore((state) => state.updateUserFeild);

  const userDetailsMutation = useMutation({
    mutationFn: async (payload) => {
      return await userService.changeUserDetail(payload);
    },
    onSuccess: (response, payload) => {
      const data = response?.data ?? response;

      if (data?.user) {
        updateUserFeilds(data.user);
        return;
      }
      const safeUpdates = Object.fromEntries(
        Object.entries(payload ?? {}).filter(
          ([, value]) => value !== undefined,
        ),
      );
      updateUserFeilds(safeUpdates);
    },
  });

  return {
    userDetailsMutation,
    updateUserDetails: userDetailsMutation.mutate,
    updateUserDetailsAsync: userDetailsMutation.mutateAsync,
    isUpdatingDetails: userDetailsMutation.isPending,
  };
}
