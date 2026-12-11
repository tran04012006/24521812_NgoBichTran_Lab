import { getPusher } from "../config/pusher.js";
import { ROOM_IDS } from "../constants/rooms.js";

export function getRoomChannel(roomId) {
  return `private-room-${roomId}`;
}

export function isAllowedChannel(channelName) {
  return ROOM_IDS.some((roomId) => getRoomChannel(roomId) === channelName);
}

export async function broadcastMessage(message) {
  if (!ROOM_IDS.includes(message.roomId)) {
    return;
  }

  try {
    await getPusher().trigger(getRoomChannel(message.roomId), "message:new", message);
    console.log(`[Pusher][${message.roomId}] Broadcast: ${message._id}`);
  } catch (error) {
    console.error(`[Pusher][${message.roomId}] Broadcast failed:`, error.name);
  }
}
