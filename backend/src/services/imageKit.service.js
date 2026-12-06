import createImagekitUploadAuth from "../utils/imageKit-Auth.js";

export const getuploadAuth = async () => {
  const uploadAuth = createImagekitUploadAuth();
  return uploadAuth;
};
