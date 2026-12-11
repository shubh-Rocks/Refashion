import { Server } from "socket.io";
import sessionMiddleware from "./session.js";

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
    console.log("socket connected :", userId);

    socket.join(`user:${userId}`);
  });

  
};
