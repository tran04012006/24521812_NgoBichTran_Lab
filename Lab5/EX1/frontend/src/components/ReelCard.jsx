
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

        // Detect the visibility of the ReelCard.

        const observer = new IntersectionObserver(
            ([entry]) => {

                const isVisible =
                    entry.isIntersecting &&
                    entry.intersectionRatio >= 0.75;

                if (isVisible) {

                    // Play the visible video.

                    video.play().catch(() => {
                        // Handle browser autoplay restrictions.
                    });

                } else {

                    // Pause the offscreen video.

                    video.pause();
                }
            },
            {
                root: container.closest(".reels-feed"),
                threshold: 0.75
            }
        );

        // Start observing the ReelCard.

        observer.observe(container);


        // ==========================================
        // 3. CLEANUP
        // ==========================================

        return () => {

            observer.disconnect();

            video.pause();
        };

    }, []);


    // ==========================================
    // 4. RENDER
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
