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

function App() {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Listen for authentication changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      }
    );

    // Cleanup authentication listener
    return unsubscribe;
  }, []);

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
    } catch (error) {
      setError(error.message);
    }
  };

  // Wait for Firebase authentication
  if (loading) {
    return <p>Loading authentication...</p>;
  }

  return (
    <main>
      <h1>Lab 5 — Sprint 2</h1>

      <h2>Firebase Modular Authentication</h2>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {user ? (
        <section>
          <h3>Welcome, {user.displayName}</h3>

          <p>Email: {user.email}</p>

          <p>UID: {user.uid}</p>

          <button onClick={handleLogout}>
            Sign out
          </button>
        </section>
      ) : (
        <button onClick={handleLogin}>
          Sign in with Google
        </button>
      )}
    </main>
  );
}

export default App;