
import { useEffect, useState } from "react";

import ReelCard from "./ReelCard.jsx";

const API_URL = "http://localhost:5000/api/v2/reels";

function App() {

    const [reels, setReels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    // ==========================================
    // 1. FETCH REELS
    // ==========================================

    useEffect(() => {

        const controller = new AbortController();

        const fetchReels = async () => {

            try {

                const response = await fetch(API_URL, {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error("Failed to fetch reels");
                }

                const data = await response.json();

                setReels(data);

            } catch (err) {

                if (err.name !== "AbortError") {
                    setError(err.message);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchReels();

        return () => controller.abort();

    }, []);


    // ==========================================
    // 2. RENDER
    // ==========================================

    return (

        <div className="app">

            <header className="app-header">

                <h1>Handcam Reels</h1>

                {/* Accessible marquee control */}

                <div className="marquee-container">

                    <input
                        type="checkbox"
                        id="pause-marquee"
                        className="marquee-pause"
                    />

                    <label htmlFor="pause-marquee">
                        Pause announcement
                    </label>

                    <div className="marquee">

                        <span className="marquee-text">
                            #JusticeForHimassTanVuu
                            — Handcam POV
                            — Technical Evidence Archive
                        </span>

                    </div>

                </div>

            </header>


            <main
                className="reels-feed"
                tabIndex={0}
                aria-label="Vertical reels feed"
            >

                {loading && (

                    <p className="status-message">
                        Loading reels...
                    </p>

                )}


                {!loading && error && (

                    <p className="status-message error">
                        {error}
                    </p>

                )}


                {!loading &&
                    !error &&
                    reels.length === 0 && (

                        <p className="status-message">
                            No reels available.
                        </p>

                    )}


                {!loading &&
                    !error &&
                    reels.map((reel) => (

                        <ReelCard
                            key={reel._id}
                            reel={reel}
                        />

                    ))}

            </main>

        </div>
    );
}

export default App;
