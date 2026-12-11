import Pusher from "pusher-js";

import { authenticatedFetch } from "./apiService.js";

let pusher = null;
let sessionUid = null;
let sessionGeneration = 0;
let disconnectTimer = null;
let activeRoom = null;
let instancesCreated = 0;

function cancelScheduledDisconnect() {
  clearTimeout(disconnectTimer);
  disconnectTimer = null;
}

export function disconnectPusher() {
  cancelScheduledDisconnect();
  sessionGeneration += 1;
  activeRoom?.release();

  if (pusher) {
    pusher.disconnect();
    for (const channel of pusher.allChannels()) {
      pusher.unsubscribe(channel.name);
    }
    pusher = null;
  }

  sessionUid = null;
}

export function retainPusherSession(uid) {
  cancelScheduledDisconnect();

  if (sessionUid !== uid) {
    disconnectPusher();
    sessionUid = uid;
  }

  const generation = ++sessionGeneration;

  return function releaseSession() {
    if (generation !== sessionGeneration) {
      return;
    }

    cancelScheduledDisconnect();
    // React Strict Mode can retain the same session again in this turn.
    disconnectTimer = setTimeout(() => {
      if (generation === sessionGeneration) {
        disconnectPusher();
      }
    }, 0);
  };
}

function authorizeChannel(client, { socketId, channelName }, callback) {
  function finish(error, data) {
    // An older authorization must never subscribe on a replacement connection.
    if (client !== pusher || client.connection.state !== "connected"
        || client.connection.socket_id !== socketId) {
      return;
    }

    if (activeRoom?.channelName !== channelName) {
      callback(new Error("Room subscription cancelled"), null);
      client.unsubscribe(channelName);
      return;
    }

    callback(error, data);
  }

  if (activeRoom?.channelName !== channelName) {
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
  if (!sessionUid) {
    throw new Error("No authenticated Pusher session");
  }

  if (!pusher) {
    const key = import.meta.env.VITE_PUSHER_KEY?.trim();
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER?.trim();

    if (!key || !cluster) {
      throw new Error("Pusher client configuration is missing");
    }

    const client = new Pusher(key, {
      cluster,
      forceTLS: true,
      enabledTransports: ["ws", "wss"],
      channelAuthorization: {
        customHandler: (params, callback) => authorizeChannel(client, params, callback)
      }
    });
    pusher = client;
    instancesCreated += 1;
  }

  return pusher;
}

export function subscribeToRoom(roomId, { onMessage, onSubscribed, onStatus }) {
  const client = getPusher();
  activeRoom?.release();

  const channelName = `private-room-${roomId}`;
  const room = { roomId, channelName, release };
  activeRoom = room;
  const channel = client.subscribe(channelName);
  let released = false;

  function handleMessage(message) {
    if (!released && message?.roomId === roomId && typeof message._id === "string") {
      onMessage(message);
    }
  }

  function handleSubscribed() {
    if (!released) {
      onStatus("Connected");
      onSubscribed?.();
    }
  }

  function handleSubscriptionError() {
    if (!released) {
      onStatus("Channel authorization failed");
    }
  }

  function handleConnectionState({ current }) {
    if (released) {
      return;
    }

    const status = {
      connected: "Connecting to room...",
      unavailable: "Disconnected. Reconnecting...",
      failed: "WebSocket connection failed",
      disconnected: "Disconnected"
    }[current];

    onStatus(status ?? "Connecting...");
  }

  function release() {
    if (released) {
      return;
    }
    released = true;

    channel.unbind("message:new", handleMessage);
    channel.unbind("pusher:subscription_succeeded", handleSubscribed);
    channel.unbind("pusher:subscription_error", handleSubscriptionError);
    client.connection.unbind("state_change", handleConnectionState);

    if (activeRoom === room) {
      activeRoom = null;
    }
    client.unsubscribe(channelName);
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

  return release;
}

export function getPusherDiagnostics() {
  const connectionState = pusher?.connection.state ?? "disconnected";

  return {
    instancesCreated,
    activeClientCount: pusher ? 1 : 0,
    connectionState,
    socketId: connectionState === "connected" ? pusher.connection.socket_id : null,
    activeRoomSubscriptions: activeRoom ? 1 : 0,
    subscribedRoom: activeRoom?.roomId ?? null
  };
}

if (import.meta.hot) {
  import.meta.hot.dispose(disconnectPusher);
}
