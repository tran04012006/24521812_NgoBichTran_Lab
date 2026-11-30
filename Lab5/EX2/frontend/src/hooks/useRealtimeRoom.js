import { useEffect, useRef } from "react";
import Pusher from "pusher-js";

export function useRealtimeRoom(roomId, onMessage) {
  const onMessageRef = useRef(onMessage);

  // Keep the latest message callback
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  // Manage WebSocket lifecycle
  useEffect(() => {
    if (!roomId) {
      return;
    }

    const client = new Pusher(
      import.meta.env.VITE_PUSHER_KEY,
      {
        cluster: import.meta.env.VITE_PUSHER_CLUSTER,
        forceTLS: true
      }
    );

    const channelName = `room-${roomId}`;

    const channel = client.subscribe(channelName);

    channel.bind("chat-message", (message) => {
      onMessageRef.current(message);
    });

    console.log(`[Pusher] Subscribed to ${channelName}`);

    // Cleanup WebSocket resources
    return () => {
      channel.unbind_all();

      client.unsubscribe(channelName);

      client.disconnect();

      console.log(
        `[Pusher] Disconnected from ${channelName}`
      );
    };
  }, [roomId]);
}