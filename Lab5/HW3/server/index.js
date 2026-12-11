import express from "express";

import { connectDatabase, isDatabaseConnected } from "./config/database.js";
import { initializeFirebaseAdmin } from "./config/firebaseAdmin.js";
import Room from "./models/Room.js";
import Message from "./models/Message.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { seedRooms } from "./seed/seedRooms.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.get("/api/health", (req, res) => {
  const databaseConnected = isDatabaseConnected();

  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    message: databaseConnected
      ? "Backend and database are running"
      : "Database is disconnected",
    database: databaseConnected ? "connected" : "disconnected"
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/rooms", chatRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON request body" });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large" });
  }

  if (error instanceof URIError && error.status === 400) {
    return res.status(400).json({ error: "Invalid request path" });
  }

  console.error("API error:", error.name);
  return res.status(500).json({ error: "Internal server error" });
});


async function startServer() {
  let startupStage = "Firebase Admin initialization";
  try {
    initializeFirebaseAdmin();
    startupStage = "Database connection";
    await connectDatabase();
    startupStage = "Database initialization";
    await Promise.all([Room.init(), Message.init()]);
    await seedRooms();
    startupStage = "HTTP listener startup";
    app.listen(PORT, "127.0.0.1", (error) => {
      if (error) {
        console.error("HTTP listener startup failed:", error.name);
        process.exit(1);
      }
      console.log("Server running at http://127.0.0.1:" + PORT);
    });
  } catch (error) {
    console.error(startupStage + " failed:", error.name);
    process.exit(1);
  }
}

await startServer();
