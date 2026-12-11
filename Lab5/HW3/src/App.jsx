import { useEffect, useState } from "react";

import Chat from "./components/Chat.jsx";
import { firebaseConfigured } from "./config/firebase.js";
import { loginWithGoogle, logout, subscribeToAuth } from "./services/authService.js";
import { disconnectPusher, retainPusherSession } from "./services/pusherService.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!firebaseConfigured) {
      return;
    }

    let releaseSession;
    const unsubscribe = subscribeToAuth((currentUser) => {
      releaseSession?.();
      releaseSession = undefined;

      if (currentUser) {
        releaseSession = retainPusherSession(currentUser.uid);
      } else {
        disconnectPusher();
      }

      setUser(currentUser);
      setError("");
      setLoading(false);
    });

    return () => {
      unsubscribe();
      releaseSession?.();
    };
  }, []);

  async function handleLogin() {
    setError("");
    setBusy(true);

    try {
      await loginWithGoogle();
    } catch (error) {
      setError(`Google sign-in failed: ${error?.code || "Unknown error"}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setError("");
    setBusy(true);

    try {
      await logout();
    } catch {
      setError("Sign-out failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="login-container">
        <p role="status">Checking authentication...</p>
      </main>
    );
  }

  if (user) {
    return (
      <Chat
        key={user.uid}
        user={user}
        onLogout={handleLogout}
        logoutBusy={busy}
        logoutError={error}
      />
    );
  }

  return (
    <main className="login-container">
      <section className="login-panel" aria-labelledby="login-heading" aria-busy={busy}>
        <h1 id="login-heading">Community Chat</h1>
        <p>Sign in with Google to join the community discussion.</p>
        {!firebaseConfigured && (
          <p>Set the Firebase client values in .env to enable sign-in.</p>
        )}
        <button type="button" onClick={handleLogin} disabled={busy || !firebaseConfigured}>
          {busy ? "Signing in..." : "Sign in with Google"}
        </button>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    </main>
  );
}
