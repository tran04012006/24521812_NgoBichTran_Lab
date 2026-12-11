import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  getRooms,
  getMessages,
  sendMessage
} from "../services/apiService.js";

import {
  subscribeToRoom
} from "../services/pusherService.js";

const MAX_MESSAGE_LENGTH = 2000;

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString(
    [],
    {
      hour: "2-digit",
      minute: "2-digit"
    }
  );
}

// Merge REST API messages and Pusher events.
// Use MongoDB _id to prevent duplicate messages.
function mergeMessages(current, incoming) {
  const messages = new Map();

  for (const message of current) {
    messages.set(message._id, message);
  }

  for (const message of incoming) {
    messages.set(message._id, message);
  }

  return [...messages.values()].sort(
    (first, second) => {
      const difference =
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime();

      if (difference !== 0) {
        return difference;
      }

      return first._id.localeCompare(
        second._id
      );
    }
  );
}

function RoomConversation({
  room,
  user,
  sending,
  setSending
}) {
  const [messages, setMessages] = useState([]);

  const [text, setText] = useState("");

  const [loading, setLoading] = useState(true);

  const [loadError, setLoadError] =
    useState("");

  const [sendError, setSendError] =
    useState("");

  const [connectionStatus, setConnectionStatus] =
    useState("Connecting...");

  const messagesEndRef = useRef(null);

  const sendingRef = useRef(false);

  // Load message history and subscribe to real-time events.
  useEffect(() => {
    let active = true;

    let latestRequest = 0;

    let unsubscribe = null;

    async function loadMessages() {
      const requestId = ++latestRequest;

      try {
        const data = await getMessages(
          room._id
        );

        if (
          !active ||
          requestId !== latestRequest
        ) {
          return;
        }

        setMessages((previousMessages) =>
          mergeMessages(
            previousMessages,
            data
          )
        );

        setLoadError("");
      } catch (error) {
        if (
          active &&
          requestId === latestRequest
        ) {
          setLoadError(error.message);
        }
      } finally {
        if (
          active &&
          requestId === latestRequest
        ) {
          setLoading(false);
        }
      }
    }

    function handleIncomingMessage(message) {
      if (
        !active ||
        message.roomId !== room._id
      ) {
        return;
      }

      setMessages((previousMessages) =>
        mergeMessages(
          previousMessages,
          [message]
        )
      );
    }

    function handleStatus(status) {
      if (active) {
        setConnectionStatus(status);
      }
    }

    // Load existing messages immediately.
    void loadMessages();

    try {
      unsubscribe = subscribeToRoom(
        room._id,
        {
          onMessage: handleIncomingMessage,

          onSubscribed: () => {
            // Synchronize message history again
            // after successful subscription.
            if (active) {
              void loadMessages();
            }
          },

          onStatus: handleStatus
        }
      );
    } catch {
      if (active) {
        setConnectionStatus(
          "Real-time connection unavailable"
        );
      }
    }

    return () => {
      active = false;

      unsubscribe?.();
    };
  }, [room._id]);

  // Scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "instant",
      block: "end"
    });
  }, [messages, loading]);

  async function handleSendMessage(event) {
    event.preventDefault();

    const trimmedText = text.trim();

    if (
      !trimmedText ||
      trimmedText.length > MAX_MESSAGE_LENGTH ||
      sending ||
      sendingRef.current ||
      loading ||
      loadError
    ) {
      return;
    }

    sendingRef.current = true;

    setSending(true);

    setSendError("");

    try {
      const message = await sendMessage(
        room._id,
        trimmedText
      );

      setMessages((previousMessages) =>
        mergeMessages(
          previousMessages,
          [message]
        )
      );

      setText("");
    } catch (error) {
      setSendError(error.message);
    } finally {
      sendingRef.current = false;

      setSending(false);
    }
  }

  return (
    <section
      className="chat-content"
      aria-labelledby="room-heading"
    >
      <header className="room-header">
        <h2 id="room-heading">
          {room.name}
        </h2>

        <p>{room.description}</p>

        {room._id === "community-appeal" && (
          <p>#JusticeForHimassTanVuu</p>
        )}

        <p role="status">
          Real-time: {connectionStatus}
        </p>
      </header>

      <div
        className="message-list"
        role="log"
        aria-label={`${room.name} messages`}
        aria-live="polite"
        aria-busy={loading}
      >
        {loading && (
          <p
            className="empty-state"
            role="status"
          >
            Loading messages...
          </p>
        )}

        {loadError && (
          <p
            className="error"
            role="alert"
          >
            {loadError}
          </p>
        )}

        {!loading &&
          !loadError &&
          messages.length === 0 && (
            <p className="empty-state">
              No messages yet. Start the
              conversation!
            </p>
          )}

        {messages.map((message) => {
          const isOwnMessage =
            message.senderUid === user.uid;

          return (
            <article
              key={message._id}
              className={`message ${
                isOwnMessage
                  ? "own-message"
                  : ""
              }`}
            >
              <div className="message-meta">
                <strong>
                  {isOwnMessage
                    ? "You"
                    : message.senderName}
                </strong>

                <time dateTime={message.createdAt}>
                  {formatTime(
                    message.createdAt
                  )}
                </time>
              </div>

              <div className="message-bubble">
                {message.text}
              </div>
            </article>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {sendError && (
        <p
          className="error composer-error"
          role="alert"
        >
          {sendError}
        </p>
      )}

      <form
        className="message-form"
        onSubmit={handleSendMessage}
      >
        <label
          className="sr-only"
          htmlFor="message-input"
        >
          Message
        </label>

        <input
          id="message-input"
          type="text"
          placeholder="Type a message..."
          value={text}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(event) =>
            setText(event.target.value)
          }
          disabled={
            sending ||
            loading ||
            Boolean(loadError)
          }
          autoComplete="off"
        />

        <button
          type="submit"
          disabled={
            sending ||
            loading ||
            Boolean(loadError) ||
            !text.trim()
          }
        >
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
