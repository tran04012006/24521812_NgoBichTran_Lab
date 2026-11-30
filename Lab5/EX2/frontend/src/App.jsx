import { useEffect, useState } from "react";

import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  auth,
  googleProvider
} from "./config/firebase";

import {
  useRealtimeRoom
} from "./hooks/useRealtimeRoom";

function App() {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [roomId, setRoomId] = useState("1");

  const [messages, setMessages] = useState([]);

  // Firebase authentication listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Connect only when authenticated
  useRealtimeRoom(
    user ? roomId : null,
    (message) => {
      setMessages((previousMessages) => [
        ...previousMessages,
        message
      ]);
    }
  );

  // Google Sign-In
  const handleLogin = async () => {
    try {
      setError("");

      await signInWithPopup(
        auth,
        googleProvider
      );
    } catch (error) {
      setError(error.message);
    }
  };

  // Google Sign-Out
  const handleLogout = async () => {
    try {
      setError("");

      await signOut(auth);

      setMessages([]);
    } catch (error) {
      setError(error.message);
    }
  };

  // Switch chat rooms
  const handleRoomChange = (event) => {
    setMessages([]);

    setRoomId(event.target.value);
  };

  if (loading) {
    return <p>Loading authentication...</p>;
  }

  return (
    <main>
      <h1>Lab 5 — Sprint 2</h1>

      <h2>Real-time Messaging</h2>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {user ? (
        <>
          <section>
            <h3>Welcome, {user.displayName}</h3>

            <p>Email: {user.email}</p>

            <p>UID: {user.uid}</p>

            <button onClick={handleLogout}>
              Sign out
            </button>
          </section>

          <hr />

          <section>
            <label htmlFor="room">
              Select room:{" "}
            </label>

            <select
              id="room"
              value={roomId}
              onChange={handleRoomChange}
            >
              <option value="1">Room 1</option>
              <option value="2">Room 2</option>
              <option value="3">Room 3</option>
            </select>

            <h3>Current Room: {roomId}</h3>

            <h4>Messages</h4>

            {messages.length === 0 ? (
              <p>No messages yet.</p>
            ) : (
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
            )}
          </section>
        </>
      ) : (
        <button onClick={handleLogin}>
          Sign in with Google
        </button>
      )}
    </main>
  );
}

export default App;