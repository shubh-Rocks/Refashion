import prisma from "../configs/prisma.js";

class UserRepository {
  findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  findByPhone(phone) {
    return prisma.user.findUnique({
      where: {
        phone,
      },
    });
  }

  createUser(data) {
    return prisma.user.create({
      data,
    });
  }

  verifyUser(email) {
    return prisma.user.update({
      where: {
        email,
      },
      data: {
        isVerified: true,
      },
    });
  }

  createLoginHistory(data) {
    return prisma.loginHistory.create({
      data,
    });
  }

  async findAllForAdmin(filters = {}) {
    const { role, status, search, searchQuery, page = 1, limit = 10 } = filters;

    const finalSearch = searchQuery || search;

    const pageNumber = Number(page) || 0;
    const pageSize = Number(limit) || 10;

    const skip = (pageNumber - 1) * pageSize;

    const where = {};

    if (role && role !== "all") {
      where.role = role;
    }

    if (status && status !== "all") {
      const lowerStatus = status.toLowerCase();
      if (lowerStatus === "blocked") {
        where.isBlocked = true;
      } else if (lowerStatus === "active") {
        where.isBlocked = false;
      }
    }

    if (finalSearch) {
      where.OR = [
        { fullname: { contains: finalSearch, mode: "insensitive" } },
        { email: { contains: finalSearch, mode: "insensitive" } },
      ];
    }

    const [users, totalCount, totalBlockUser] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          fullname: true,
          email: true,
          points: true,
          isBlocked: true,
          isVerified: true,
          avatar: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
      prisma.user.count({
        where: { isBlocked: true },
      }),
      prisma.user.count.apply({
        where: {},
      }),
    ]);

    return {
      users,
      totalBlockUser,
      pagination: {
        total: totalCount,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  }

  countAll() {
    return prisma.user.count();
  }

  findById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullname: true,
        email: true,
        role: true,
        isBlocked: true,
        isVerified: true,
        points: true,
        createdAt: true,
      },
    });
  }

  updateBlockStatus(id, isBlocked) {
    return prisma.user.update({
      where: { id },
      data: { isBlocked },
      select: {
        id: true,
        fullname: true,
        email: true,
        role: true,
        isBlocked: true,
      },
    });
  }

  createItemList(data) {
    return prisma.item.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        type: data.type ?? null,
        size: data.size,
        condition: data.condition,
        tags: Array.isArray(data.tags) ? data.tags : [],
        images: Array.isArray(data.images) ? data.images : [],
        pointsValue: Number(data.pointsValue),
        userId: data.userId,
      },
    });
  }

  updateUserDetails(userId, { fullname, phone, bio, avatar }) {
    return prisma.user.update({
      where: { id: userId },
      data: { fullname, phone, bio, avatar },
      select: {
        id: true,
        fullname: true,
        bio: true,
        phone: true,
        avatar: true,
      },
    });
  }

  updatePassword(userId, newPassword) {
    return prisma.user.update({
      where: { id: userId },
      data: { password: newPassword },
      select: {
        id: true,
      },
    });
  }

  findApprovedItems({ filter, limit, cursor, userId }) {
    return prisma.item.findMany({
      where: {
        AND: [{ status: "APPROVED" }, ...(Array.isArray(filter) ? filter : [])],
      },
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],

      select: {
        id: true,
        title: true,
        images: true,
        condition: true,
        size: true,
        pointsValue: true,
        userId: true,
        wishlistEntries: {
          where: { userId },
          select: { id: true },
        },
      },
    });
  }

  findUniqueApprovedItem(itemId, userId) {
    if (!itemId) return null;

    return prisma.item.findUnique({
      where: { id: itemId },
      select: {
        title: true,
        description: true,
        status: true,
        images: true,
        tags: true,
        pointsValue: true,
        condition: true,
        size: true,
        type: true,
        category: true,
        userId: true,
        wishlistEntries: {
          where: { userId },
          select: { id: true },
        },
        user: {
          select: {
            id: true,
            fullname: true,
            avatar: true,
          },
        },
      },
    });
  }

  getCartItems(userId) {
    return prisma.cart.findUnique({
      where: { userId },
      select: {
        id: true,
        cartItems: {
          include: {
            item: {
              select: {
                id: true,
                status: true,
                title: true,
                images: true,
                condition: true,
                pointsValue: true,
              },
            },
          },
          orderBy: { addedAt: "desc" },
        },
      },
    });
  }

  addToCart(userId, addItemId) {
    return prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId },
        create: { userId },
        update: {},
        select: { id: true },
      });

      return tx.cartItem.upsert({
        where: {
          cartId_itemId: {
            cartId: cart.id,
            itemId: addItemId,
          },
        },

        create: {
          cartId: cart.id,
          itemId: addItemId,
        },

        update: {},
        include: {
          item: {
            select: {
              id: true,
              title: true,
              images: true,
              pointsValue: true,
            },
          },
        },
      });
    });
  }

  getWishlist(userId) {
    return prisma.wishlistItem.findMany({
      where: { userId, item: { status: "APPROVED" } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        item: {
          select: {
            id: true,
            title: true,
            description: true,
            category: true,
            type: true,
            size: true,
            condition: true,
            images: true,
            pointsValue: true,
            status: true,
            userId: true,
            user: { select: { id: true, fullname: true, avatar: true } },
          },
        },
      },
    });
  }

  addToWishlist(userId, itemId) {
    return prisma.wishlistItem.upsert({
      where: { userId_itemId: { userId, itemId } },
      create: { userId, itemId },
      update: {},
      select: { id: true, userId: true, itemId: true, createdAt: true },
    });
  }

  removeFromWishlist(userId, itemId) {
    return prisma.wishlistItem.deleteMany({ where: { userId, itemId } });
  }

  async getDashboardStats(userId) {
    const [itemsListed, activeSwaps, completedSwaps, itemsRedeemed] =
      await Promise.all([
        prisma.item.count({ where: { userId } }),
        prisma.swapRequest.count({
          where: {
            OR: [{ requesterId: userId }, { ownerId: userId }],
            status: { in: ["PENDING", "ACCEPTED"] },
          },
        }),
        prisma.swapRequest.count({
          where: {
            OR: [{ requesterId: userId }, { ownerId: userId }],
            status: "COMPLETED",
          },
        }),
        prisma.item.count({ where: { userId, status: "REDEEMED" } }),
      ]);

    return { itemsListed, activeSwaps, completedSwaps, itemsRedeemed };
  }
}

export const userRepository = new UserRepository();
