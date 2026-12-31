import prisma from "../configs/prisma.js";

class ActivityRepository {
  create(data) {
    return prisma.activity.create({ data });
  }

  findRecentForUser(userId, { limit, cursor }) {
    return prisma.activity.findMany({
      where: { userId },
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        type: true,
        metadata: true,
        createdAt: true,
      },
    });
  }
}

export const activityRepository = new ActivityRepository();
