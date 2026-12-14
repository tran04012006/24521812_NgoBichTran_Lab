import type { User } from "firebase/auth";

interface NavbarProps {
  user: User | null;
  pending: boolean;
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
}

function Navbar({
  user,
  pending,
  onLogin,
  onLogout,
}: NavbarProps) {
  return (
    <header className="navbar">
      <nav
        className="navbar-content"
        aria-label="Main navigation"
      >
        <h1 className="logo">
          #JusticeForHimassTanVuu
        </h1>

        {user ? (
          <div className="user-section">
            {user.photoURL && (
              <img
                className="avatar"
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
              />
            )}

            <span className="username">
              {user.displayName ??
                user.email ??
                "User"}
            </span>

            <button
              type="button"
              className="logout-button"
              onClick={onLogout}
              disabled={pending}
            >
              {pending ? "Signing out..." : "Sign out"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="login-button"
            onClick={onLogin}
            disabled={pending}
          >
            {pending
              ? "Signing in..."
              : "Sign in with Google"}
          </button>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
