import { useEffect, useRef, useState } from "react";

import { getMessages, getRooms, sendMessage } from "../services/apiService.js";
import { subscribeToRoom } from "../services/pusherService.js";

const MAX_MESSAGE_LENGTH = 2000;
const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit"
});

function mergeMessages(current, incoming) {
  const messages = new Map(current.map((message) => [message._id, message]));

  for (const message of incoming) {
    messages.set(message._id, message);
  }

  return [...messages.values()].sort((first, second) =>
    Date.parse(first.createdAt) - Date.parse(second.createdAt)
    || first._id.localeCompare(second._id)
  );
}

function RoomConversation({ room, user, sending, setSending, logoutBusy }) {
  const roomId = room._id;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sendError, setSendError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");
  const messageListRef = useRef(null);
  const messageInputRef = useRef(null);
  const sendButtonRef = useRef(null);
  const submissionPending = useRef(false);
  const shouldAutoScrollRef = useRef(true);
  const composerReadOnly = sending || logoutBusy || loading || Boolean(loadError);
  const trimmedText = text.trim();
  const canSend = !composerReadOnly && trimmedText.length > 0
    && trimmedText.length <= MAX_MESSAGE_LENGTH;

  useEffect(() => {
    let active = true;
    let latestRequest = 0;
    let unsubscribe;

    async function loadMessages() {
      const request = ++latestRequest;
      try {
        const history = await getMessages(roomId);
        if (active && request === latestRequest) {
          setMessages((current) => mergeMessages(current, history));
          setLoadError("");
        }
      } catch (error) {
        if (active && request === latestRequest) {
          setLoadError(error.message);
        }
      } finally {
        if (active && request === latestRequest) {
          setLoading(false);
        }
      }
    }

    void loadMessages();
    try {
      unsubscribe = subscribeToRoom(roomId, {
        onMessage(message) {
          if (active) {
            setMessages((current) => mergeMessages(current, [message]));
          }
        },
        onSubscribed() {
          if (active) {
            void loadMessages();
          }
        },
        onStatus(status) {
          if (active) {
            setConnectionStatus(status);
          }
        }
      });
    } catch {
      setConnectionStatus("Connection unavailable");
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [roomId]);

  useEffect(() => {
    const list = messageListRef.current;
    if (shouldAutoScrollRef.current) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages, loading]);

  function handleMessageScroll(event) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    shouldAutoScrollRef.current = scrollHeight - scrollTop - clientHeight <= 60;
  }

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
      shouldAutoScrollRef.current = true;
      setMessages((history) => mergeMessages(history, [message]));
      setText("");
      if (document.activeElement === sendButtonRef.current) {
        messageInputRef.current?.focus({ preventScroll: true });
      }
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
        <p className="connection-status" role="status">Real-time: {connectionStatus}</p>
      </header>

      <div
        ref={messageListRef}
        className="message-list"
        role="log"
        aria-label={`${room.name} message history`}
        aria-live="polite"
        aria-relevant="additions text"
        aria-atomic="false"
        aria-busy={loading}
        tabIndex={0}
        onScroll={handleMessageScroll}
      >
        {loading && <p className="empty-state">Loading messages...</p>}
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

      {sendError && <p id="composer-error" className="error composer-error" role="alert">{sendError}</p>}

      <form
        className="message-form"
        aria-label="Send a chat message"
        aria-busy={sending}
        onSubmit={handleSubmit}
      >
        <label className="sr-only" htmlFor="message-input">Message</label>
        <input
          ref={messageInputRef}
          id="message-input"
          type="text"
          placeholder="Type a message..."
          value={text}
          maxLength={MAX_MESSAGE_LENGTH}
          aria-describedby={sendError ? "composer-error" : undefined}
          onChange={(event) => setText(event.target.value)}
          readOnly={composerReadOnly}
          autoComplete="off"
        />
        <button ref={sendButtonRef} type="submit" aria-disabled={!canSend}>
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerToggleRef = useRef(null);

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

  function isDrawerToggleVisible() {
    return Boolean(drawerToggleRef.current?.getClientRects().length);
  }

  function closeDrawer() {
    if (isDrawerToggleVisible()) {
      drawerToggleRef.current.focus({ preventScroll: true });
    }
    setDrawerOpen(false);
  }

  function handleSelectRoom(roomId) {
    if (sending || logoutBusy) {
      return;
    }

    setSelectedRoomId(roomId);
    closeDrawer();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && drawerOpen && isDrawerToggleVisible()) {
      event.preventDefault();
      closeDrawer();
    }
  }

  return (
    <main className="chat-app" onKeyDown={handleKeyDown}>
      <header className="app-header">
        <div className="app-heading">
          <h1>Community Chat</h1>
          <p>Signed in as {user.displayName || user.email || "User"}</p>
        </div>
        <button
          ref={drawerToggleRef}
          type="button"
          className="drawer-toggle"
          aria-expanded={drawerOpen}
          aria-controls="room-drawer"
          onClick={() => setDrawerOpen((open) => !open)}
        >
          {drawerOpen ? "Close rooms" : "Rooms"}
        </button>
        <button type="button" className="logout-button" onClick={onLogout} disabled={logoutBusy || sending}>
          {logoutBusy ? "Signing out..." : "Sign out"}
        </button>
      </header>

      {logoutError && <p className="error composer-error" role="alert">{logoutError}</p>}

      <div className="chat-layout">
        <aside
          id="room-drawer"
          className={drawerOpen ? "room-sidebar drawer-open" : "room-sidebar"}
          aria-labelledby="drawer-heading"
        >
          <h2 id="drawer-heading">Chat rooms</h2>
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
                  onClick={() => handleSelectRoom(room._id)}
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
