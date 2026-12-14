import { useEffect, useState } from "react";

import {
  onAuthStateChanged,
  type User,
} from "firebase/auth";

import {
  auth,
  loginWithGoogle,
  logout,
} from "./config/firebase";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        if (!active) return;

        const currentRequest = ++requestId;

        setError("");
        setUser(currentUser);

        if (!currentUser) {
          setLoading(false);
          return;
        }

        setLoading(true);

        try {
          const token = await currentUser.getIdToken();

          const response = await fetch(
            `${API_URL}/api/auth/me`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) {
            throw new Error("Authentication failed");
          }
        } catch {
          if (active && currentRequest === requestId) {
            setError("Unable to verify your account.");
          }
        } finally {
          if (active && currentRequest === requestId) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleLogin = async () => {
    try {
      setError("");
      await loginWithGoogle();
    } catch {
      setError("Google login failed. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      setError("");
      await logout();
    } catch {
      setError("Logout failed. Please try again.");
    }
  };

  if (loading) {
    return (
      <main>
        <p role="status">Loading...</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Social Evidence Feed</h1>

      <p>#JusticeForHimassTanVuu</p>

      {error && <p role="alert">{error}</p>}

      {user ? (
        <section>
          <h2>Welcome, {user.displayName}</h2>

          <p>{user.email}</p>

          <button
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </section>
      ) : (
        <button
          type="button"
          onClick={handleLogin}
        >
          Sign in with Google
        </button>
      )}
    </main>
  );
}

export default App;
