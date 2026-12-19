import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { protectMutations } from "./middleware/auth.middleware.js";
import mediaRouter from "./routes/media.routes.js";
import postRouter from "./routes/post.routes.js";

export const app = express();

app.use(cors({
  origin: env.CLIENT_URL,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use("/api/v2", protectMutations);
app.use(express.json());
app.use("/api/v2/media", mediaRouter);
app.use("/api/v2/posts", postRouter);

app.get("/api/v2/health", (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: "Server is running",
    database: isConnected ? "Connected" : "Disconnected",
  });
});
