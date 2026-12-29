import prisma from "../configs/prisma.js";

class ChatRepository {
  findConversationBetweenUsers(userId1, userId2, itemId) {
    return prisma.conversation.findFirst({
      where: {
        itemId: itemId || undefined,
        AND: [
          { participants: { some: { userId: userId1 } } },
          { participants: { some: { userId: userId2 } } },
        ],
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                fullname: true,
                avatar: true,
              },
            },
          },
        },
      },
    });
  }

  createConversation({ participantIds, itemId }) {
    return prisma.conversation.create({
      data: {
        itemId: itemId || undefined,
        participants: {
          create: participantIds.map((userId) => ({
            userId,
          })),
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                fullname: true,
                avatar: true,
              },
            },
          },
        },
      },
    });
  }

  findUserConversation(userId) {
    return prisma.conversation.findMany({
      where: {
        participants: { some: { userId } },
      },
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                fullname: true,
                avatar: true,
              },
            },
          },
        },

        messages: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
        item: {
          select: {
            id: true,
            title: true,
            images: true,
          },
        },
      },
    });
  }

  findParticipantUserIds(conversationId) {
    return prisma.conversationParticipant.findMany({
      where: { conversationId },
      select: { userId: true },
    });
  }

  findConversationById(id) {
    return prisma.conversation.findUnique({
      where: {
        id: id,
      },
      include: {
        participants: true,
      },
    });
  }

  isParticipants(conversationId, userId) {
    return prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId: conversationId,
          userId: userId,
        },
      },
    });
  }

  creatMessage({ conversationId, senderId, content }) {
    return prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullname: true,
            avatar: true,
          },
        },
      },
    });
  }

  findMessagesCursor(conversationId, { limit, cursor }) {
    return prisma.message.findMany({
      where: {
        conversationId,
      },
      take: limit + 1,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),

      orderBy: [{ createdAt: "desc" }, { id: "desc" }],

      include: {
        sender: {
          select: {
            id: true,
            fullname: true,
            avatar: true,
          },
        },
      },
    });
  }

  countMessages(conversationId) {
    return prisma.message.count({
      where: {
        conversationId,
      },
    });
  }

  touchConversation(conversationId) {
    return prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });
  }

  markRead(conversationId, userId) {
    return prisma.conversationParticipant.update({
      where: {
        conversationId_userId: { conversationId, userId },
      },
      data: { lastReadAt: new Date() },
    });
  }
}

export const chatRepository = new ChatRepository();
