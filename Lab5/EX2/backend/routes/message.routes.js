import { Router } from "express";

import Message from "../models/Message.js";

import {
  verifyToken
} from "../middleware/verifyToken.js";

const router = Router();

router.post(
  "/",
  verifyToken,

  async (req, res) => {
    const { roomId, text } = req.body || {};

    if (
      !["1", "2", "3"].includes(roomId) ||
      typeof text !== "string" ||
      !text.trim() ||
      text.length > 1000
    ) {
      return res.status(400).json({
        message: "Invalid room or message"
      });
    }

    const message = await Message.create({
      roomId,

      senderUid: req.user.uid,

      senderName:
        req.user.name ||
        req.user.email ||
        "User",

      role:
        req.user.role === "admin"
          ? "admin"
          : "user",

      text: text.trim()
    });

    return res.status(201).json(message);
  }
);

export default router;