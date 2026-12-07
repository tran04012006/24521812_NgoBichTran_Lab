import { useEffect, useRef } from "react";
import EndorseButton from "./EndorseButton.jsx";
import TelemetryHUD from "./TelemetryHUD.jsx";

const playbackThreshold = 0.6;

export default function ReelCard({ reel, endorsement, onEndorse }) {
  const titleId = `title-${reel._id}`;
  const cardRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    const video = videoRef.current;
    if (!card || !video || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      if (entry.isIntersecting && entry.intersectionRatio >= playbackThreshold) {
        video.play().catch((error) => {
          if (error.name !== "AbortError") {
            console.warn("Video playback failed:", error.message);
          }
        });
      } else {
        video.pause();
      }
    }, { root: card.closest(".reels-feed"), threshold: playbackThreshold });

    observer.observe(card);

    return () => {
      observer.disconnect();
      observer.takeRecords();
      video.pause();
    };
  }, []);

  return (
    <article ref={cardRef} className="reel-card" aria-labelledby={titleId}>
      <div className="reel-video-container">
        <video
          ref={videoRef}
          className="reel-video"
          src={reel.videoUrl}
          aria-label={reel.title}
          controls
          muted
          loop
          playsInline
          preload="metadata"
        >
          Your browser does not support HTML5 video.
        </video>
        <TelemetryHUD telemetry={reel.telemetry} isMock={reel.isMock} />
      </div>

      <div className="reel-info">
        {reel.isMock && (
          <span className="mock-label">Mock video · Simulated data</span>
        )}
        <h2 id={titleId}>{reel.title}</h2>
        <p>{reel.playerTag}</p>
        <p>{reel.tournament} · {reel.stage}</p>
        <p>{reel.description}</p>
        <EndorseButton
          count={reel.endorseCount ?? 0}
          endorsement={endorsement}
          onEndorse={onEndorse}
        />
      </div>
    </article>
  );
}
