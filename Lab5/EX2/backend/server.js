import "dotenv/config";
import express from "express";
import cors from "cors";

import pusher from "./config/pusher.js";

// Initialize Express
const app = express();

// Environment configuration
const PORT = process.env.PORT || 5000;

const CLIENT_URL =
  process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(
  cors({
    origin: CLIENT_URL
  })
);

app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Sprint 2 backend is running",
    pusherConfigured: Boolean(pusher)
  });
});

// Start server
app.listen(PORT, () => {
  console.log(
    `Server running at http://localhost:${PORT}`
  );

  console.log("Pusher configuration loaded");
});