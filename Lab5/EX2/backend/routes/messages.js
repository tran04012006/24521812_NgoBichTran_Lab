import { Router } from "express";
import pusher from "../config/pusher.js";
import { verifyToken } from "../middleware/verifyToken.js";
import Message from "../models/Message.js";

const router = Router();
const roomIds = new Set(["1", "2", "3"]);

router.use(verifyToken);

router.get("/", async (req, res) => {
  const { roomId } = req.query;

  if (!roomIds.has(roomId)) {
    return res.status(400).json({ message: "Invalid room." });
  }

  const messages = await Message.find({ roomId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(100)
    .lean();

  res.json(messages.reverse());
});

router.post("/", async (req, res) => {
  const { roomId, text } = req.body ?? {};
  const normalizedText = typeof text === "string" ? text.trim() : "";

  if (!roomIds.has(roomId) || !normalizedText || normalizedText.length > 1000) {
    return res.status(400).json({
      message: "Choose a valid room and enter a message of 1–1000 characters.",
    });
  }

  const { uid, name } = req.user;
  const message = await Message.create({
    roomId,
    text: normalizedText,
    senderUid: uid,
    senderName: name || "User",
  });

  res.status(201).json(message);
});

router.post("/authorize", (req, res) => {
  const { socketId, channelName } = req.body ?? {};

  if (
    typeof socketId !== "string" ||
    !/^\d+\.\d+$/.test(socketId) ||
    typeof channelName !== "string" ||
    !/^private-room-[123]$/.test(channelName)
  ) {
    return res.status(400).json({ message: "Invalid Pusher subscription." });
  }

  res.json(pusher.authorizeChannel(socketId, channelName));
});

export default router;