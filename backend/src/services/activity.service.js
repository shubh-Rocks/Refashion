import { activityRepository } from "../repository/activity.repository.js";

class ActivityService {
  async record(userId, type, metadata = undefined) {
    try {
      await activityRepository.create({
        userId,
        type,
        ...(metadata ? { metadata } : {}),
      });
    } catch (error) {
      console.error("Failed to record user activity", error);
    }
  }

  async getRecent(userId, { limit = 6, cursor } = {}) {
    const pageSize = Math.min(30, Math.max(1, Number(limit) || 6));
    const rows = await activityRepository.findRecentForUser(userId, {
      limit: pageSize,
      cursor: cursor || undefined,
    });
    const hasMore = rows.length > pageSize;
    const activities = hasMore ? rows.slice(0, pageSize) : rows;

    return {
      activities,
      hasMore,
      nextCursor: hasMore ? activities[activities.length - 1]?.id : null,
    };
  }
}

export const activityService = new ActivityService();
