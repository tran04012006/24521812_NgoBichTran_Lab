import { useEffect, useRef, useState } from "react";

import { getMessages, getRooms, sendMessage } from "../services/apiService.js";

const MAX_MESSAGE_LENGTH = 2000;
const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit"
});

function RoomConversation({ room, user, sending, setSending, logoutBusy }) {
  const roomId = room._id;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sendError, setSendError] = useState("");
  const messageListRef = useRef(null);
  const submissionPending = useRef(false);
  const composerDisabled = sending || logoutBusy || loading || Boolean(loadError);
  const trimmedText = text.trim();
  const canSend = !composerDisabled && trimmedText.length > 0
    && trimmedText.length <= MAX_MESSAGE_LENGTH;

  useEffect(() => {
    let active = true;

    async function loadMessages() {
      try {
        const history = await getMessages(roomId);
        if (active) {
          setMessages(history);
        }
      } catch (error) {
        if (active) {
          setLoadError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMessages();
    return () => {
      active = false;
    };
  }, [roomId]);

  useEffect(() => {
    const list = messageListRef.current;
    list.scrollTop = list.scrollHeight;
  }, [messages, loading]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!canSend || submissionPending.current) {
      return;
    }

    submissionPending.current = true;
    setSending(true);
    setSendError("");

    try {
      const message = await sendMessage(roomId, trimmedText);
      setMessages((history) =>
        history.some((item) => item._id === message._id) ? history : [...history, message]
      );
      setText("");
    } catch (error) {
      setSendError(error.message);
    } finally {
      submissionPending.current = false;
      setSending(false);
    }
  }

  return (
    <section className="chat-content" aria-labelledby="room-heading">
      <header className="room-header">
        <h2 id="room-heading">{room.name}</h2>
        <p>{room.description}</p>
        {roomId === "community-appeal" && <p>#JusticeForHimassTanVuu</p>}
      </header>

      <div
        ref={messageListRef}
        className="message-list"
        role="log"
        aria-label={`${room.name} messages`}
        aria-busy={loading}
        tabIndex={0}
      >
        {loading && <p className="empty-state" role="status">Loading messages...</p>}
        {loadError && <p className="error" role="alert">{loadError}</p>}
        {!loading && !loadError && messages.length === 0 && (
          <p className="empty-state">No messages yet. Start the conversation!</p>
        )}

        {messages.map((message) => {
          const ownMessage = message.senderUid === user.uid;

          return (
            <article key={message._id} className={ownMessage ? "message own-message" : "message"}>
              <div className="message-meta">
                <strong>{ownMessage ? "You" : message.senderName}</strong>
                <time dateTime={message.createdAt}>
                  {timeFormatter.format(new Date(message.createdAt))}
                </time>
              </div>
              <div className="message-bubble">{message.text}</div>
            </article>
          );
        })}
      </div>

      {sendError && <p className="error composer-error" role="alert">{sendError}</p>}

      <form className="message-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="message-input">Message</label>
        <input
          id="message-input"
          type="text"
          placeholder="Type a message..."
          value={text}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(event) => setText(event.target.value)}
          disabled={composerDisabled}
          autoComplete="off"
        />
        <button type="submit" disabled={!canSend}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}

export default function Chat({ user, onLogout, logoutBusy, logoutError }) {
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadRooms() {
      try {
        const availableRooms = await getRooms();
        if (active) {
          setRooms(availableRooms);
          setSelectedRoomId(availableRooms[0]?._id ?? "");
        }
      } catch (error) {
        if (active) {
          setError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRooms();
    return () => {
      active = false;
    };
  }, []);

  const selectedRoom = rooms.find((room) => room._id === selectedRoomId);

  return (
    <main className="chat-app">
      <header className="app-header">
        <div className="app-heading">
          <h1>Community Chat</h1>
          <p>Signed in as {user.displayName || user.email || "User"}</p>
        </div>
        <button type="button" onClick={onLogout} disabled={logoutBusy || sending}>
          {logoutBusy ? "Signing out..." : "Sign out"}
        </button>
      </header>

      {logoutError && <p className="error composer-error" role="alert">{logoutError}</p>}

      <div className="chat-layout">
        <aside className="room-sidebar">
          <h2>Chat rooms</h2>
          {loading && <p role="status">Loading rooms...</p>}
          {error && <p className="error" role="alert">{error}</p>}

          <nav aria-label="Chat rooms">
            {rooms.map((room) => {
              const selected = room._id === selectedRoomId;

              return (
                <button
                  key={room._id}
                  type="button"
                  className={selected ? "room-button active-room" : "room-button"}
                  aria-pressed={selected}
                  disabled={sending || logoutBusy}
                  onClick={() => setSelectedRoomId(room._id)}
                >
                  {room.name}
                </button>
              );
            })}
          </nav>
        </aside>

        {selectedRoom ? (
          <RoomConversation
            key={selectedRoom._id}
            room={selectedRoom}
            user={user}
            sending={sending}
            setSending={setSending}
            logoutBusy={logoutBusy}
          />
        ) : (
          <section className="chat-content">
            {!loading && !error && <p className="empty-state">No chat rooms available.</p>}
          </section>
        )}
      </div>
    </main>
  );
}
