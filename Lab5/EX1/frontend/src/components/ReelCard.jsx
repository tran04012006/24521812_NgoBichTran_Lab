
function ReelCard({ reel }) {
    return (
        <article className="reel-card">

            <video
                className="reel-video"
                src={reel.videoUrl}
                controls
                muted
                loop
                playsInline
                preload="metadata"
            />

            <div className="reel-content">

                <h2 className="reel-title">
                    {reel.title}
                </h2>

                <p className="reel-description">
                    {reel.description}
                </p>

                <div className="endorsement-section">

                    <button
                        type="button"
                        className="endorse-button"
                        disabled
                    >
                        ♥ Endorse
                    </button>

                    <span className="endorsement-count">
                        {reel.endorsements ?? 0} endorsements
                    </span>

                </div>
            </div>
        </article>
    );
}

export default ReelCard;
