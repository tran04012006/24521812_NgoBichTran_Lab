import Navbar from "./components/Navbar";
import MediaUpload from "./components/MediaUpload";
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
        <p role="status">
          Loading authentication...
        </p>
      </main>
    );
  }

  return (
    <>
      <Navbar
        user={user}
        pending={pending}
        onLogin={login}
        onLogout={logout}
      />

      <main className="container">
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <section className="card">
          <h2>Media Social Platform</h2>

          {user ? (
            <>
              <p>Welcome, {user.displayName ?? "User"}!</p>
              <MediaUpload key={user.uid} />
            </>
          ) : (
            <p>
              Sign in with Google to share posts
              and interact with the community.
            </p>
          )}
        </section>
      </main>
    </>
  );
}

export default App;
