import { useEffect, useRef, useState } from "react";
import ReelCard from "./components/ReelCard.jsx";
import ReelFilters from "./components/ReelFilters.jsx";

export default function App() {
  const [feed, setFeed] = useState({ status: "loading" });
  const [player, setPlayer] = useState(null);
  const [stage, setStage] = useState(null);
  const feedRef = useRef(null);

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

  const { status, reels = [], message } = feed;
  const players = [null, ...new Set(reels.map((reel) => reel.playerTag))];
  const stages = [null, ...new Set(reels.map((reel) => reel.stage))];
  const filteredReels = reels.filter((reel) => {
    const matchesPlayer = player === null || reel.playerTag === player;
    const matchesStage = stage === null || reel.stage === stage;
    return matchesPlayer && matchesStage;
  });

  function changePlayer(nextPlayer) {
    setPlayer(nextPlayer);
    feedRef.current?.scrollTo(0, 0);
  }

  function changeStage(nextStage) {
    setStage(nextStage);
    feedRef.current?.scrollTo(0, 0);
  }

  return (
    <>
      <header className="app-header">
        <h1>#JusticeForHimassTanVuu</h1>
        <p>Telemetry Reels Platform</p>
        {status === "ready" && (
          <>
            <ReelFilters
              players={players}
              stages={stages}
              player={player}
              stage={stage}
              onPlayerChange={changePlayer}
              onStageChange={changeStage}
            />
            <p className="filter-result" role="status">
              Showing {filteredReels.length} of {reels.length} reels
            </p>
          </>
        )}
      </header>

      {status === "ready" ? (
        <main ref={feedRef} className="reels-feed" aria-label="Video reels" tabIndex={0}>
          {filteredReels.length ? (
            filteredReels.map((reel) => <ReelCard key={reel._id} reel={reel} />)
          ) : (
            <div className="empty-state">
              <p>{reels.length ? "No reels match your filters." : "No reels available."}</p>
            </div>
          )}
        </main>
      ) : (
        <main className="status-screen">
          {status === "loading" && <p role="status">Loading reels...</p>}
          {status === "error" && <p role="alert">{message}</p>}
        </main>
      )}
    </>
  );
}
