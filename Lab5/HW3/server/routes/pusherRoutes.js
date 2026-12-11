import express, { Router } from "express";

import { getPusher } from "../config/pusher.js";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
import { isAllowedChannel } from "../services/pusherService.js";

const router = Router();

router.post("/auth", verifyFirebaseToken, express.json({ limit: "4kb" }), (req, res) => {
  const socketId = req.body?.socket_id;
  const channelName = req.body?.channel_name;

  if (typeof socketId !== "string" || !/^\d+\.\d+$/.test(socketId)
      || typeof channelName !== "string") {
    return res.status(400).json({ error: "Invalid channel authorization request" });
  }

  if (!isAllowedChannel(channelName)) {
    return res.status(403).json({ error: "Channel access denied" });
  }

  const authorization = getPusher().authorizeChannel(socketId, channelName);
  res.set("Cache-Control", "no-store");
  return res.status(200).json(authorization);
});

export default router;
