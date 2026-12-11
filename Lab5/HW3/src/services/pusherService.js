import Pusher from "pusher-js";

import { authenticatedFetch } from "./apiService.js";

const roomSubscriptions = new Map();
let pusher = null;
let disconnectTimer = null;

function authorizeChannel({ socketId, channelName }, callback) {
  function finish(error, data) {
    // The SDK resets pending subscriptions when it changes sockets.
    if (pusher.connection.state !== "connected" || pusher.connection.socket_id !== socketId) {
      return;
    }

    if (!roomSubscriptions.has(channelName)) {
      callback(new Error("Room subscription cancelled"), null);
      pusher.unsubscribe(channelName);
      return;
    }

    callback(error, data);
  }

  if (!roomSubscriptions.has(channelName)) {
    finish(null, null);
    return;
  }

  void authenticatedFetch("/api/pusher/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ socket_id: socketId, channel_name: channelName })
  }).then(
    (data) => finish(null, data),
    (error) => finish(error, null)
  );
}

export function getPusher() {
  if (!pusher) {
    const key = import.meta.env.VITE_PUSHER_KEY?.trim();
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER?.trim();

    if (!key || !cluster) {
      throw new Error("Pusher client configuration is missing");
    }

    pusher = new Pusher(key, {
      cluster,
      forceTLS: true,
      channelAuthorization: { customHandler: authorizeChannel }
    });
  } else if (pusher.connection.state === "disconnected") {
    pusher.connect();
  }

  return pusher;
}

export function disconnectPusher() {
  clearTimeout(disconnectTimer);
  disconnectTimer = null;

  if (pusher) {
    pusher.disconnect();
    for (const channel of pusher.allChannels()) {
      if (!roomSubscriptions.has(channel.name)) {
        pusher.unsubscribe(channel.name);
      }
    }
  }
}

export function subscribeToRoom(roomId, { onMessage, onSubscribed, onStatus }) {
  const client = getPusher();
  const channelName = `private-room-${roomId}`;
  clearTimeout(disconnectTimer);
  disconnectTimer = null;

  const listenerCount = roomSubscriptions.get(channelName) ?? 0;
  roomSubscriptions.set(channelName, listenerCount + 1);
  const channel = listenerCount ? client.channel(channelName) : client.subscribe(channelName);

  function handleMessage(message) {
    if (message?.roomId === roomId && typeof message._id === "string") {
      onMessage(message);
    }
  }

  function handleSubscribed() {
    onStatus("Connected");
    onSubscribed?.();
  }

  function handleSubscriptionError() {
    onStatus("Channel authorization failed");
  }

  function handleConnectionState({ current }) {
    if (current === "connected") {
      onStatus("Connecting to room...");
    } else if (current === "initialized" || current === "connecting") {
      onStatus("Connecting...");
    } else {
      onStatus("Disconnected. Reconnecting...");
    }
  }

  channel.bind("message:new", handleMessage);
  channel.bind("pusher:subscription_succeeded", handleSubscribed);
  channel.bind("pusher:subscription_error", handleSubscriptionError);
  client.connection.bind("state_change", handleConnectionState);

  if (channel.subscribed) {
    handleSubscribed();
  } else {
    handleConnectionState({ current: client.connection.state });
  }

  let released = false;

  return function unsubscribe() {
    if (released) {
      return;
    }
    released = true;

    channel.unbind("message:new", handleMessage);
    channel.unbind("pusher:subscription_succeeded", handleSubscribed);
    channel.unbind("pusher:subscription_error", handleSubscriptionError);
    client.connection.unbind("state_change", handleConnectionState);

    const remaining = roomSubscriptions.get(channelName) - 1;
    if (remaining > 0) {
      roomSubscriptions.set(channelName, remaining);
      return;
    }

    roomSubscriptions.delete(channelName);
    client.unsubscribe(channelName);

    // React can replace the room effect in the same turn.
    if (roomSubscriptions.size === 0) {
      disconnectTimer = setTimeout(disconnectPusher, 0);
    }
  };
}
