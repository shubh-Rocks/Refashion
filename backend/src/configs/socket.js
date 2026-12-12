import { Server } from "socket.io";
import sessionMiddleware from "./session.js";
import { chatService } from "../services/chat.service.js";

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localHost:3000",
      Credential: true,
    },
  });

  io.engine.use(sessionMiddleware);

  io.use((socket, next) => {
    const user = socket.request.session?.user;

    if (!user?.id) {
      return next(new Error(unauthorized));
    }
    socket.user = user;
    next();
  });

  io.on("connection", (socket) => {

    const userId = socket.user.id;

    socket.join(`user:${userId}`);

    socket.on("join_conversation", async (conversationId, ack) => {
      try {
        const result = await chatService.assertParticipant(
          conversationId,
          userId,
        );

        if (!result) throw new Error("Not a participant");

        socket.join(`conversation:${conversationId}`);
        if (typeof ack === "function") ack({ ok: true });
        
      } catch (err) {
        if (typeof ack === "function") {
          ack({ ok: false, message: err.message });
        }
      }
    });

    socket.on("leave_conversation", (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on("send_message", async (payload, ack) => {
      try {
        const { conversationId, content } = payload || {};

        if (!conversationId || !content) {
          throw new Error("Invalid message payload");
        }

        if (content.length > 2000) {
          throw new Error("Message too long");
        }

        const message = await chatService.sendMessage(
          conversationId,
          userId,
          content.trim(),
        );

        io.to(`conversation:${conversationId}`).emit("new_message", {
          conversationId,
          message,
        });

        if (typeof ack === "function") {
          ack({ ok: false, message: err.message });
        }        

      } catch (err) {
        if (typeof ack === "function") {
          ack({ ok: false, message: err.message });
        } else {
          socket.emit("error_message", { message: err.message });
        }
      }
      socket.on("disconnect", () => {
        console.log("Socket disconnected", userId);
      });
    });


  });

  return io;
};
