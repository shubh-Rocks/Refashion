import { userRepository } from "../repository/user.repository.js";

class UserSevice {
  async listItem(data) {
    const images = Array.isArray(data.photos)
      ? data.photos.map((photo) => photo.url).filter(Boolean)
      : Array.isArray(data.images)
        ? data.images
            .map((img) => (typeof img === "string" ? img : img?.url))
            .filter(Boolean)
        : [];

    return await userRepository.createItemList({
      ...data,
      images,
    });
  }
}

export const userService = new UserSevice();
