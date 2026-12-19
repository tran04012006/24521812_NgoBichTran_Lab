import Navbar from "./components/Navbar";
import NewsFeed from "./components/NewsFeed";
import Stories from "./components/Stories";

import { useAuth } from "./hooks/useAuth";

function App() {
  const {
    user,
    loading,
    pending,
    error,
    login,
    logout,
  } = useAuth();

  if (loading) {
    return (
      <main className="container">
        <div className="feed-state">
          <div
            className="spinner"
            aria-hidden="true"
          />

          <p role="status">
            Loading authentication...
          </p>
        </div>
      </main>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
      >
        Skip to main content
      </a>

      <Navbar
        user={user}
        pending={pending}
        onLogin={login}
        onLogout={logout}
      />

      <main
        id="main-content"
        className="container"
      >
        {error && (
          <p
            className="error-message"
            role="alert"
          >
            {error}
          </p>
        )}

        {!user && (
          <div className="welcome-card">
            <h2>Community Feed</h2>

            <p>
              Sign in with Google to share posts
              and interact with the community.
            </p>
          </div>
        )}

        <Stories />

        <NewsFeed
          key={user?.uid ?? "guest"}
          currentUserId={user?.uid ?? null}
        />
      </main>
    </>
  );
}

export default App;
