
import Header from "./components/Header.jsx";
import EvidenceGrid from "./components/EvidenceGrid.jsx";

import { clips } from "./data/clips.js";

import "./App.css";

function App() {
  return (
    <div className="app">

      <Header />

      <main className="app-content">

        <section
          className="welcome-card"
          aria-labelledby="dashboard-title"
        >

          <span className="section-label">
            LAB 5 — SPRINT 1
          </span>

          <h2 id="dashboard-title">
            Evidence Dashboard
          </h2>

          <p>
            Technical evidence archive for Himass
            and TanVuu.
          </p>

          <p>
            Demonstration records — not verified
            match evidence.
          </p>

          <EvidenceGrid clips={clips} />

        </section>

      </main>

      <footer className="app-footer">
        Smart Software System Team — UIT
      </footer>

    </div>
  );
}

export default App;
