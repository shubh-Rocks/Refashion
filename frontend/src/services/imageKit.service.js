import apiClient from "@/lib/apiClient";
import axios from "axios";

export const getImagekitAuth = async () => {
  const response = await apiClient.get("/imageKitUpload/auth");
  return response.data?.data?.data ?? response.data?.data ?? response.data;
};

export const uploadToImageKit = async (file, folder = "/listings") => {
  const authData = await getImagekitAuth();
  const publicKey = authData?.publicKey;
  const token = authData?.token;
  const expire = authData?.expire;
  const signature = authData?.signature;
  if (!publicKey || !token || !expire || !signature) {
    throw new Error("Missing ImageKit auth fields from backend response");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", file.name || "upload.jpg");
  formData.append("publicKey", publicKey);
  formData.append("signature", signature);
  formData.append("expire", String(expire));
  formData.append("token", token);
  formData.append("folder", folder);

  try {
    const response = await axios.post(
      "https://upload.imagekit.io/api/v1/files/upload",
      formData,
      { withCredentials: false },
    );
    if (!response.data?.url) {
      throw new Error("ImageKit did not return an image URL");
    }
    return response.data;
  } catch (err) {
    console.error("ImageKit 400 detail:", err?.response?.data);
    throw err;
  }
};
