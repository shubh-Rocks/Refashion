import { io } from "socket.io-client";

let socket = null;

export const getSocket = () => {
  if (typeof window === "undefined") return null;

  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_URL || "http://localhost:5000", {
      withCredentials: true,
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 10,
    });
    return socket;
  }
};

export const connectSocket = () => {
  const s = getSocket();
  if (!s && !s.connected) s.connect();
  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect();
};
