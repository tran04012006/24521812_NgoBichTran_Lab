import Pusher from "pusher";

let pusher = null;

export function initializePusher() {
  if (pusher) {
    return pusher;
  }

  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  const cluster = process.env.PUSHER_CLUSTER?.trim();

  if (!appId || !key || !secret || !cluster) {
    throw new Error("Pusher credentials are missing");
  }

  pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });
  console.log("Pusher initialized");
  return pusher;
}

export function getPusher() {
  if (!pusher) {
    throw new Error("Pusher is not initialized");
  }

  return pusher;
}
