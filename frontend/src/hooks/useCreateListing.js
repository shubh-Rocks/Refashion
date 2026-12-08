import { uploadToImageKit } from "@/services/imageKit.service";
import { userService } from "@/services/user.service";
import { useMutation } from "@tanstack/react-query";

export const useImageKitUpload = () => {
  return useMutation({
    mutationFn: (file) => {
      return uploadToImageKit(file);
    },
  });
};

export const listItem = () => {
  return useMutation({
    mutationFn: (data) => {
      return userService.ListItem(data);
    },
  });
};
