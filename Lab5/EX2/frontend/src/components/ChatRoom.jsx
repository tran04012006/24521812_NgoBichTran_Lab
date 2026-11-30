import { useCallback, useEffect, useState } from "react";
import { realtimeConfigured, useRealtimeRoom } from "../hooks/useRealtimeRoom.js";
import { apiRequest } from "../services/api.js";

function mergeMessages(previous, incoming) {
  const byId = new Map(previous.map((message) => [message._id, message]));
  for (const message of incoming) byId.set(message._id, message);

  return [...byId.values()].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a._id.localeCompare(b._id),
  );
}

function RoomMessages({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [liveError, setLiveError] = useState("");
  const [sending, setSending] = useState(false);

  const loadMessages = useCallback((signal) => {
    apiRequest(`/messages?roomId=${roomId}`, { signal }).then(
      (history) => {
        if (signal.aborted) return;
        setMessages((previous) => mergeMessages(previous, history));
        setHistoryError("");
      },
      (error) => {
        if (!signal.aborted) setHistoryError(error.message);
      },
    );
  }, [roomId]);

  useEffect(() => {
    const controller = new AbortController();
    loadMessages(controller.signal);
    return () => controller.abort();
  }, [loadMessages]);

  useRealtimeRoom(roomId, {
    onMessage(message) {
      setMessages((previous) => mergeMessages(previous, [message]));
    },
    onSubscribed(signal) {
      setLiveError("");
      loadMessages(signal);
    },
    onError: setLiveError,
  });

  async function handleSend(event) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText || sending) return;

    try {
      setError("");
      setSending(true);

      const saved = await apiRequest("/messages", {
        method: "POST",
        body: JSON.stringify({ roomId, text: trimmedText }),
      });

      setMessages((previous) => mergeMessages(previous, [saved]));
      setText((current) => current.trim() === trimmedText ? "" : current);
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section>
      <h3>Room {roomId}</h3>
      {historyError && <p role="alert">{historyError}</p>}
      {liveError && <p role="alert">{liveError}</p>}
      {error && <p role="alert">{error}</p>}

      <ul>
        {messages.map((message) => (
          <li key={message._id}>
            <strong>{message.senderName}:</strong> {message.text}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSend}>
        <input
          aria-label="Message"
          placeholder="Enter message"
          value={text}
          maxLength={1000}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" disabled={sending || !text.trim()}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}

export default function ChatRoom() {
  const [roomId, setRoomId] = useState("1");

  return (
    <section>
      <h2>Real-time Chat</h2>
      {!realtimeConfigured && (
        <p role="alert">Set VITE_PUSHER_KEY and VITE_PUSHER_CLUSTER to receive live messages.</p>
      )}

      <label htmlFor="room">Select room: </label>
      <select id="room" value={roomId} onChange={(event) => setRoomId(event.target.value)}>
        <option value="1">Room 1</option>
        <option value="2">Room 2</option>
        <option value="3">Room 3</option>
      </select>

      <RoomMessages key={roomId} roomId={roomId} />
    </section>
  );
}