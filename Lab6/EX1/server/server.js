import "dotenv/config";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";

import Post from "./models/Post.js";

import authMiddleware from "./middleware/authMiddleware.js";

import uploadRoutes from "./routes/uploadRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "16kb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Social Evidence Feed API is running",
  });
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "Authentication successful",
    user: req.user,
  });
});

app.use("/api/uploads", uploadRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("Request failed:", error.name);

  const status = error.status || 500;

  return res.status(status).json({
    message:
      status === 400
        ? "Invalid request"
        : status === 413
          ? "Request too large"
          : "Internal server error",
  });
});

const startServer = async () => {
  try {
    await connectDB();

    await Post.init();

    console.log("Post model initialized");

    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
