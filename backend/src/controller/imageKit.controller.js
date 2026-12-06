import { getuploadAuth } from "../services/imageKit.service.js";

export const getUploadAuthController = async (req, res, next) => {
  try {
    const authData = await getuploadAuth();
    res.status(200).json(authData);
  } catch (err) {
    next(err);
  }
};
