import prisma from "../configs/prisma.js";
import { itemRepository } from "../repository/items.repository.js";
import { userRepository } from "../repository/user.repository.js";
import bcrypt from "bcryptjs";
class UserSevice {
  async userDetails(userId, { fullname, bio, phone, avatar }) {
    return await userRepository.updateUserDetails(userId, {
      fullname,
      bio,
      phone,
      avatar,
    });
  }

  async updatePassword(userId, currentPassword, newPassword) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.password) {
      throw new Error("Password not found or you have signUp with google");
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) throw new Error("Password do not match");

    const passwordHash = await bcrypt.hash(newPassword, 12);

    return await userRepository.updatePassword(userId, passwordHash);
  }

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

  async getItemsForUser({
    userId,
    limit = 10,
    cursor,
    search,
    category,
    condition,
  } = {}) {
    const filter = [];

    if (search?.trim()) {
      const q = search.trim();
      filter.push({
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      });
    }

    if (condition && condition.trim().toLowerCase() !== "all") {
      filter.push({
        condition: {
          equals: condition.trim(),
          mode: "insensitive",
        },
      });
    }
    if (category && category.trim().toLowerCase() !== "all") {
      filter.push({
        category: { equals: category.trim(), mode: "insensitive" },
      });
    }

    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

    const rows = await userRepository.findApprovedItems({
      limit: limitNum,
      cursor: cursor || undefined,
      filter,
      userId,
    });

    const hasMore = rows.length > limitNum;
    const items = (hasMore ? rows.slice(0, limitNum) : rows).map(
      ({ wishlistEntries, ...item }) => ({
        ...item,
        isWishlisted: wishlistEntries.length > 0,
      }),
    );
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return { items, nextCursor, hasMore };
  }

  async getItemsOfId(itemId, userId) {
    if (!itemId || typeof itemId !== "string") {
      const err = new Error("Invalid item ID");
      err.statusCode = 400;
      throw err;
    }

    const data = await userRepository.findUniqueApprovedItem(itemId, userId);

    if (!data || data.status !== "APPROVED") {
      const err = new Error("Data not found");
      err.statusCode = 404;
      throw err;
    }
    const { wishlistEntries, ...item } = data;
    return { ...item, isWishlisted: wishlistEntries.length > 0 };
  }

  async getWishlist(userId) {
    return userRepository.getWishlist(userId);
  }

  async addWishlistItem(userId, itemId) {
    const item = await itemRepository.findById(itemId);
    if (!item || item.status !== "APPROVED") {
      const err = new Error("Item not found");
      err.statusCode = 404;
      throw err;
    }
    if (item.userId === userId) {
      const err = new Error("You cannot add your own item to your wishlist");
      err.statusCode = 400;
      throw err;
    }
    return userRepository.addToWishlist(userId, itemId);
  }

  async removeWishlistItem(userId, itemId) {
    return userRepository.removeFromWishlist(userId, itemId);
  }

  async getCartItems(userId) {
    return await userRepository.getCartItems(userId);
  }

  async getDashboardStats(userId) {
    return await userRepository.getDashboardStats(userId);
  }

  async addToCartItem(userId, itemId) {
    const item = await itemRepository.findById(itemId);

    if (!item) {
      const err = new Error("Item not found");
      err.statusCode = 404;
      throw err;
    }

    if (item.userId === userId) {
      const err = new Error("You cannot add your own item");
      err.statusCode = 400;
      throw err;
    }

    return await userRepository.addToCart(userId, itemId);
  }
}

export const userService = new UserSevice();
