import express, { Router } from "express";

import { ROOM_IDS } from "../constants/rooms.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import Message from "../models/Message.js";
import Room from "../models/Room.js";

const router = Router();
const MESSAGE_LIMIT = 100;
const MAX_MESSAGE_LENGTH = 2000;

router.use(verifyFirebaseToken);

router.param("roomId", (req, res, next, roomId) => {
  if (!ROOM_IDS.includes(roomId)) {
    return res.status(404).json({ error: "Chat room not found" });
  }

  return next();
});

router.get("/", async (req, res) => {
  const rooms = await Room.find({ _id: { $in: ROOM_IDS } }).lean();
  const orderedRooms = ROOM_IDS
    .map((roomId) => rooms.find((room) => room._id === roomId))
    .filter(Boolean);

  return res.status(200).json({ rooms: orderedRooms });
});

router.get("/:roomId/messages", async (req, res) => {
  const messages = await Message.find({ roomId: req.params.roomId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(MESSAGE_LIMIT)
    .lean();

  return res.status(200).json({ messages: messages.reverse() });
});

router.post("/:roomId/messages", express.json({ limit: "16kb" }), async (req, res) => {
  const text = req.body?.text;

  if (typeof text !== "string") {
    return res.status(400).json({ error: "Message text must be a string" });
  }

  const trimmedText = text.trim();

  if (!trimmedText) {
    return res.status(400).json({ error: "Message cannot be empty" });
  }

  if (trimmedText.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`
    });
  }

  const message = await Message.create({
    roomId: req.params.roomId,
    senderUid: req.user.uid,
    senderName: req.user.name,
    text: trimmedText
  });

  return res.status(201).json({ message });
});

export default router;
