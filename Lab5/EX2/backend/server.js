import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDatabase } from "./config/database.js";
import pusher from "./config/pusher.js";
import Message from "./models/Message.js";
import messages from "./routes/messages.js";

const app = express();
const port = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: clientUrl }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Sprint 2 backend is running",
    pusherConfigured: true,
  });
});

app.use("/api/v2/messages", messages);

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON body." });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large." });
  }

  console.error("Request failed:", error.message);
  res.status(500).json({ message: "Internal server error." });
});

async function broadcastMessage({ fullDocument: message }) {
  try {
    await pusher.trigger(
      `private-room-${message.roomId}`,
      "chat-message",
      message,
    );
  } catch (error) {
    console.error("Pusher broadcast failed:", error.message);
  }
}

async function start() {
  await connectDatabase();
  await Message.init();

  const stream = Message.db.db.collection(Message.collection.name).watch(
    [{ $match: { operationType: "insert" } }],
    { maxAwaitTimeMS: 1000 },
  );

  // Open the cursor before accepting incoming requests.
  const firstInsert = await stream.tryNext();
  const server = app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });

  server.on("error", (error) => {
    console.error("HTTP server failed:", error.message);
    process.exit(1);
  });

  try {
    if (firstInsert) await broadcastMessage(firstInsert);

    for await (const insert of stream) {
      await broadcastMessage(insert);
    }

    throw new Error("Message change stream closed unexpectedly.");
  } finally {
    await stream.close();
  }
}

start().catch((error) => {
  console.error("Backend failed:", error.message);
  process.exit(1);
});