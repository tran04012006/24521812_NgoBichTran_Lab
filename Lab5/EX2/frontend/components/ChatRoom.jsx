import { useState } from "react";

import {
  useRealtimeRoom
} from "../hooks/useRealtimeRoom";

import {
  apiRequest
} from "../services/api";

function RoomMessages({ roomId }) {
  const [messages, setMessages] = useState([]);

  const [text, setText] = useState("");

  const [error, setError] = useState("");

  const [sending, setSending] = useState(false);

  // Receive messages from Pusher
  useRealtimeRoom(roomId, (message) => {
    setMessages((previous) => {
      const exists = previous.some(
        (item) => item._id === message._id
      );

      if (exists) {
        return previous;
      }

      return [...previous, message];
    });
  });

  // Send message to backend
  const handleSend = async (event) => {
    event.preventDefault();

    if (!text.trim() || sending) {
      return;
    }

    try {
      setError("");
      setSending(true);

      await apiRequest("/messages", {
        method: "POST",

        body: JSON.stringify({
          roomId,
          text: text.trim()
        })
      });

      setText("");
    } catch (error) {
      setError(error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section>
      <h3>Room {roomId}</h3>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      <ul>
        {messages.map((message) => (
          <li key={message._id}>
            <strong>
              {message.senderName}:
            </strong>{" "}

            {message.text}
          </li>
        ))}
      </ul>

      <form onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Enter message"
          value={text}
          maxLength={1000}
          onChange={(event) =>
            setText(event.target.value)
          }
        />

        <button
          type="submit"
          disabled={sending}
        >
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

      <label htmlFor="room">
        Select room:{" "}
      </label>

      <select
        id="room"
        value={roomId}
        onChange={(event) =>
          setRoomId(event.target.value)
        }
      >
        <option value="1">Room 1</option>
        <option value="2">Room 2</option>
        <option value="3">Room 3</option>
      </select>

      <RoomMessages
        key={roomId}
        roomId={roomId}
      />
    </section>
  );
}