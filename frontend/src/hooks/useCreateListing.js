import { uploadToImageKit } from "@/services/imageKit.service";
import { useMutation } from "@tanstack/react-query";

export const useImageKitUpload = () => {
  return useMutation({
    mutationFn: (file) => {
      return uploadToImageKit(file);
    },
  });
};
