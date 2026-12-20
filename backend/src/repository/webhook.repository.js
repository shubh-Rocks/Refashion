import prisma from "../configs/prisma.js";

class WebhookRepository {
  async createEvent(data) {
    return await prisma.webhookEvent.create({
      data,
    });
  }

  async findEventById(eventId) {
    return await prisma.webhookEvent.findUnique({
      where: {
        eventId,
      },
    });
  }

  async markedProcessed(eventId) {
    return await prisma.webhookEvent.updateMany({
      where: { eventId },
      data: { status: "PROCESSED", processedAt: new Date() },
    });
  }
  
  async markedFailed(eventId) {
    await prisma.webhookEvent.updateMany({
      where: { eventId },
      data: { status: "FAILED" },
    });
  }
}

export const webhookRepository = new WebhookRepository();
