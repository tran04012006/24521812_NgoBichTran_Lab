
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header() {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-label">
          UIT // S3T
        </span>

        <h1 style={{ overflowWrap: "anywhere" }}>
          #JusticeForHimassTanVuu
        </h1>

        <p>Technical Evidence Archive</p>
      </div>

      <ThemeToggle />
    </header>
  );
}
