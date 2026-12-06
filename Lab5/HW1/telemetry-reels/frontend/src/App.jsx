import { useEffect, useState } from "react";
import ReelCard from "./components/ReelCard.jsx";

export default function App() {
  const [feed, setFeed] = useState({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function loadReels() {
      try {
        const response = await fetch("/api/v2/reels", { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Failed to fetch reels: ${response.status}`);
        }

        const reels = await response.json();
        if (!Array.isArray(reels)) {
          throw new Error("The server returned an invalid reel list.");
        }

        if (!controller.signal.aborted) {
          setFeed({ status: "ready", reels });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setFeed({ status: "error", message: error.message });
        }
      }
    }

    loadReels();
    return () => controller.abort();
  }, []);

  const { status, reels, message } = feed;

  return (
    <>
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu</h1>
        <p>Telemetry Reels Platform</p>
      </header>

      {status === "ready" && reels.length > 0 ? (
        <main className="reels-feed" aria-label="Video reels" tabIndex={0}>
          {reels.map((reel) => <ReelCard key={reel._id} reel={reel} />)}
        </main>
      ) : (
        <main className="status-screen">
          {status === "loading" && <p role="status">Loading reels...</p>}
          {status === "error" && <p role="alert">{message}</p>}
          {status === "ready" && <p>No reels available.</p>}
        </main>
      )}
    </>
  );
}
