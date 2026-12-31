import "dotenv/config";
import http from "http";
import { initSocket } from "./src/configs/socket.js";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
import sessionMiddleware from "./src/configs/session.js";
import "./src/configs/passport.js";
import authRoutes from "./src/routes/auth.route.js";
import adminRoutes from "./src/routes/admin.route.js";
import userRoutes from "./src/routes/user.route.js";
import imageKitRoute from "./src/routes/imageKit.route.js";
import chatRoutes from "./src/routes/chat.route.js";
import walletRoutes from "./src/routes/wallet.route.js";
import webhookRoute from "./src/routes/webhook.route.js";
import errorHandler from "./src/middlewares/errorHandler.js";
import passport from "passport";

const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app);
const port = process.env.PORT || 5000;

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);

app.use("/api/webhooks", webhookRoute);

app.use(express.json());
app.use(cookieParser());
app.use(sessionMiddleware);
app.use(passport.initialize());
app.use(passport.session());

app.get("/health", (req, res) => {
  res.status(200).json({
    message: "ok",
    success: true,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);
app.use("/api/imageKitUpload", imageKitRoute);
app.use("/api/chat", chatRoutes);
app.use("/api/wallet", walletRoutes);

app.use(errorHandler);

initSocket(server);

server.listen(port, () => {
  console.log(`server is running in port:${port}`);
});
