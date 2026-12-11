import express from "express";
import mongoose from "mongoose";

import { connectDatabase, isDatabaseConnected } from "./config/database.js";
import { initializeFirebaseAdmin } from "./config/firebaseAdmin.js";
import { initializePusher } from "./config/pusher.js";
import Room from "./models/Room.js";
import Message from "./models/Message.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import pusherRoutes from "./routes/pusherRoutes.js";
import { seedRooms } from "./seed/seedRooms.js";
import {
  getActiveStreamCount,
  startChangeStreams,
  stopChangeStreams
} from "./services/changeStreamService.js";
import { broadcastMessage } from "./services/pusherService.js";

const app = express();

const PORT = process.env.PORT || 5000;
let server;
let shuttingDown = false;
let startupStage = "Firebase Admin initialization";

app.get("/api/health", (req, res) => {
  const databaseConnected = isDatabaseConnected();

  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    message: databaseConnected
      ? "Backend and database are running"
      : "Database is disconnected",
    database: databaseConnected ? "connected" : "disconnected",
    changeStreams: getActiveStreamCount()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", chatRoutes);
app.use("/api/pusher", pusherRoutes);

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

async function shutdown(reason, exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`Shutting down: ${reason}`);
  const deadline = setTimeout(() => {
    console.error("Graceful shutdown timed out");
    process.exit(1);
  }, 15000);
  deadline.unref();

  try {
    if (server) {
      await startup.catch(() => {});
      if (server.listening) {
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
        });
      }
    }
  } catch (error) {
    console.error("HTTP server shutdown failed:", error.name);
    exitCode = 1;
  }

  try {
    await stopChangeStreams();
  } catch (error) {
    console.error("Change Stream shutdown failed:", error.name);
    exitCode = 1;
  }

  try {
    await startup.catch(() => {});
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  } catch (error) {
    console.error("MongoDB disconnect failed:", error.name);
    exitCode = 1;
  }

  clearTimeout(deadline);
  process.exit(exitCode);
}

async function startServer() {
  initializeFirebaseAdmin();

  startupStage = "Pusher initialization";
  initializePusher();

  startupStage = "Database connection";
  await connectDatabase();
  if (shuttingDown) {
    return;
  }

  startupStage = "Database initialization";
  await Promise.all([Room.init(), Message.init()]);
  if (shuttingDown) {
    return;
  }
  await seedRooms();
  if (shuttingDown) {
    return;
  }

  startupStage = "Change Stream initialization";
  await startChangeStreams(broadcastMessage, () => {
    void shutdown("Change Stream failure", 1);
  });
  if (shuttingDown) {
    return;
  }

  startupStage = "HTTP listener startup";
  await new Promise((resolve, reject) => {
    server = app.listen(PORT, "127.0.0.1", (error) => error ? reject(error) : resolve());
  });
  if (!shuttingDown) {
    console.log(`Server running at http://127.0.0.1:${PORT}`);
  }
}

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});
process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

const startup = startServer();
try {
  await startup;
} catch (error) {
  if (!shuttingDown) {
    console.error(`${startupStage} failed:`, error.name);
    await shutdown("Startup failure", 1);
  }
}
