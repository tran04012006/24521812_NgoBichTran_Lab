
import { useEffect, useRef } from "react";

function ReelCard({ reel }) {

    // ==========================================
    // 1. DOM REFERENCES
    // ==========================================

    const containerRef = useRef(null);
    const videoRef = useRef(null);


    // ==========================================
    // 2. AUTO-PLAY LIFECYCLE
    // ==========================================

    useEffect(() => {

        const container = containerRef.current;
        const video = videoRef.current;

        if (!container || !video) {
            return;
        }

        const observer = new IntersectionObserver(

            ([entry]) => {

                const isVisible =
                    entry.isIntersecting &&
                    entry.intersectionRatio >= 0.75;

                if (isVisible) {

                    video.play().catch(() => {});

                } else {

                    video.pause();
                }
            },

            {
                root: container.closest(".reels-feed"),
                threshold: 0.75
            }
        );

        observer.observe(container);


        // Cleanup

        return () => {

            observer.disconnect();

            video.pause();
        };

    }, []);


    // ==========================================
    // 3. RENDER
    // ==========================================

    return (

        <article
            ref={containerRef}
            className="reel-card"
        >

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
                        aria-label={`Endorse ${reel.title}`}
                        disabled
                    >

                        <span aria-hidden="true">
                            ♥
                        </span>

                        {" "}Endorse

                    </button>

                    <span className="endorsement-count">

                        {reel.endorsements ?? 0}
                        {" "}endorsements

                    </span>

                </div>

            </div>

        </article>
    );
}

export default ReelCard;
