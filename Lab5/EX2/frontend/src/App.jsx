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

import ChatRoom from "./components/ChatRoom";

export default function App() {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    return onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );
  }, []);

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

  const handleLogout = async () => {
    try {
      setError("");

      await signOut(auth);
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <main>
      <h1>Lab 5 — Sprint 2</h1>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {user ? (
        <>
          <h3>
            Welcome, {user.displayName}
          </h3>

          <button onClick={handleLogout}>
            Sign out
          </button>

          <hr />

          <ChatRoom />
        </>
      ) : (
        <button onClick={handleLogin}>
          Sign in with Google
        </button>
      )}
    </main>
  );
}