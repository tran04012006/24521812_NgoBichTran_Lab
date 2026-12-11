import express from "express";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";

import { connectDatabase, isDatabaseConnected } from "./config/database.js";
import { initializeFirebaseAdmin } from "./config/firebaseAdmin.js";
import { initializePusher } from "./config/pusher.js";
import { ROOM_IDS } from "./constants/rooms.js";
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

const PORT = Number(process.env.PORT || 5000);
const distPath = fileURLToPath(new URL("../dist/", import.meta.url));
let server;
let shuttingDown = false;
let startupStage = "Firebase Admin initialization";

app.disable("x-powered-by");

app.get("/api/health", (req, res) => {
  const databaseConnected = isDatabaseConnected();
  const changeStreams = getActiveStreamCount();
  const ready = databaseConnected && changeStreams === ROOM_IDS.length && !shuttingDown;

  return res.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "unavailable",
    message: ready
      ? "Backend and database are running"
      : "Application is unavailable",
    database: databaseConnected ? "connected" : "disconnected",
    changeStreams
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", chatRoutes);
app.use("/api/pusher", pusherRoutes);
app.use("/api", (req, res) => {
  return res.status(404).json({ error: "API endpoint not found" });
});

app.use(express.static(distPath));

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
    server = app.listen(PORT, "0.0.0.0", (error) => error ? reject(error) : resolve());
  });
  if (!shuttingDown) {
    console.log(`Server running on port ${server.address().port}`);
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
