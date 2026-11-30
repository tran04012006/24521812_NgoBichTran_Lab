import { useEffect, useEffectEvent } from "react";
import Pusher from "pusher-js";
import { apiRequest } from "../services/api.js";

const key = import.meta.env.VITE_PUSHER_KEY?.trim();
const cluster = import.meta.env.VITE_PUSHER_CLUSTER?.trim();

export const realtimeConfigured = Boolean(key && cluster);

export function useRealtimeRoom(roomId, { onMessage, onSubscribed, onError }) {
  const receiveMessage = useEffectEvent(onMessage);
  const subscribed = useEffectEvent(onSubscribed);
  const reportError = useEffectEvent(onError);

  useEffect(() => {
    if (!roomId || !realtimeConfigured) return;

    const controller = new AbortController();
    const channelName = `private-room-${roomId}`;

    const client = new Pusher(key, {
      cluster,
      forceTLS: true,
      channelAuthorization: {
        customHandler({ socketId, channelName }, callback) {
          apiRequest("/messages/authorize", {
            method: "POST",
            body: JSON.stringify({ socketId, channelName }),
            signal: controller.signal,
          }).then(
            (data) => callback(null, data),
            (error) => callback(error, null),
          );
        },
      },
    });

    const channel = client.subscribe(channelName);
    const handleMessage = (message) => receiveMessage(message);
    const handleSubscribed = () => subscribed(controller.signal);
    const handleSubscriptionError = ({ status } = {}) => {
      reportError(`Live chat subscription failed${status ? ` (HTTP ${status})` : ""}.`);
    };
    const handleConnectionError = () => reportError("Live chat connection failed.");

    channel.bind("chat-message", handleMessage);
    channel.bind("pusher:subscription_succeeded", handleSubscribed);
    channel.bind("pusher:subscription_error", handleSubscriptionError);
    client.connection.bind("error", handleConnectionError);

    return () => {
      controller.abort();
      channel.unbind("chat-message", handleMessage);
      channel.unbind("pusher:subscription_succeeded", handleSubscribed);
      channel.unbind("pusher:subscription_error", handleSubscriptionError);
      client.connection.unbind("error", handleConnectionError);
      client.unsubscribe(channelName);
      client.disconnect();
    };
  }, [roomId]);
}