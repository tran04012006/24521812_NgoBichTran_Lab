import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import ChatRoom from "./components/ChatRoom.jsx";
import { auth, firebaseError, googleProvider } from "./config/firebase.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!auth) return;

    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
  }, []);

  async function handleLogin() {
    try {
      setError("");
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleLogout() {
    try {
      setError("");
      await signOut(auth);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main>
      <h1>Lab 5 — Sprint 2</h1>
      {firebaseError && <p role="alert">{firebaseError}</p>}
      {error && <p role="alert">{error}</p>}
      {loading && <p>Loading...</p>}

      {user && (
        <>
          <h3>Welcome, {user.displayName || user.email || "User"}</h3>
          <button onClick={handleLogout}>Sign out</button>
          <hr />
          <ChatRoom key={user.uid} />
        </>
      )}

      {auth && !loading && !user && (
        <button onClick={handleLogin}>Sign in with Google</button>
      )}
    </main>
  );
}