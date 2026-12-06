export default function ReelCard({ reel }) {
  const titleId = `title-${reel._id}`;

  return (
    <article className="reel-card" aria-labelledby={titleId}>
      <video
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

      <div className="reel-info">
        {reel.isMock && (
          <span className="mock-label">Mock video · Simulated data</span>
        )}
        <h2 id={titleId}>{reel.title}</h2>
        <p>{reel.playerTag}</p>
        <p>{reel.tournament} · {reel.stage}</p>
        <p>{reel.description}</p>
      </div>
    </article>
  );
}
