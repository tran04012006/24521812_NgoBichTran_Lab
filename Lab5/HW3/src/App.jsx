import { useEffect, useState } from "react";

import { firebaseConfigured } from "./config/firebase.js";
import { getAuthenticatedUser } from "./services/apiService.js";
import { loginWithGoogle, logout, subscribeToAuth } from "./services/authService.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!firebaseConfigured) {
      return;
    }

    return subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setError("");
      setStatus("");
      setLoading(false);
    });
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
      <main className="container">
        <p role="status">Checking authentication...</p>
      </main>
    );
  }

  async function checkAuthentication() {
    setStatus("");
    try {
      const { user: verifiedUser } = await getAuthenticatedUser();
      setStatus("Backend verified user: " + verifiedUser.name);
    } catch {
      setStatus("Authentication verification failed");
    }
  }

  if (user) {
    return (
      <main className="container">
        <section className="auth-panel">
          <h1>Community Chat</h1>
          <p>Signed in as {user.displayName || user.email || "User"}</p>
          <button type="button" onClick={checkAuthentication} disabled={busy}>Verify Backend Authentication</button>
          <p role="status">{status}</p>
          <button type="button" onClick={handleLogout} disabled={busy}>Sign out</button>
          {error && <p className="error" role="alert">{error}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="container">
      <section className="auth-panel" aria-labelledby="login-heading" aria-busy={busy}>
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
