import { userService } from "@/services/user.service";
import { useAuthStore } from "@/store/authStore";
import { useMutation } from "@tanstack/react-query";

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

  const passwordMutation = useMutation({
    mutationFn: async (payload) => {
      return await userService.changePassword(payload);
    },
  });

  return {
    userDetailsMutation,
    updateUserDetails: userDetailsMutation.mutateAsync,
    updateUserDetailsAsync: userDetailsMutation.mutateAsync,
    isUpdatingDetails: userDetailsMutation.isPending,
    passwordMutation,
    changePassword: passwordMutation.mutate,
    changePasswordAsync: passwordMutation.mutateAsync,
    isChangingPassword: passwordMutation.isPending,
  };
}
