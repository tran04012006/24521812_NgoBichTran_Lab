import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";

import {
  evidenceCases,
  findEvidenceCase
} from "./data/evidence";

import { detectWebMCP } from "./webmcp";

import "./style.css";

function utc(iso: string) {
  return iso.slice(0, 19).replace("T", " ") + " UTC";
}

function App() {
  const [id, setId] = useState<string>(
    evidenceCases[0].caseId
  );

  const entry = findEvidenceCase(id);

  const api = detectWebMCP();

  if (!entry) {
    return (
      <p role="alert">
        Case unavailable.
      </p>
    );
  }

  const {
    telemetry: t,
    banLog,
    handcam: h
  } = entry;

  const seconds = h.frameCount / h.fps;

  const metrics = [
    ["Average FPS", t.averageFps],
    ["FPS stability", t.fpsStabilityPercent + "%"],
    ["Vertical recoil", t.verticalRecoilDegrees + "°"],
    ["Desync", t.desyncMs + " ms"]
  ];

  return (
    <main>
      {/* Dashboard header */}

      <header>
        <div>
          <small>CASE REVIEW / MOCK DATA</small>

          <h1>Evidence dashboard</h1>
        </div>

        <label>
          Select case

          <select
            value={id}
            onChange={(e) => setId(e.target.value)}
          >
            {evidenceCases.map((c) => (
              <option key={c.caseId}>
                {c.caseId}
              </option>
            ))}
          </select>
        </label>
      </header>

      {/* Telemetry cards */}

      <dl
        className="metrics"
        aria-label="Gameplay telemetry"
      >
        {metrics.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>

            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {/* Main dashboard layout */}

      <div className="layout">
        <div className="stack">

          {/* Server ban information */}

          <section>
            <small>SERVER LOG</small>

            <h2>{banLog.reason}</h2>

            Ban recorded at{" "}

            <time dateTime={banLog.timestampUtc}>
              {utc(banLog.timestampUtc)}
            </time>
          </section>

          {/* Handcam evidence */}

          <section>
            <small>HANDCAM / METADATA ONLY</small>

            <h2>
              {seconds} seconds at {h.fps} FPS
            </h2>

            Starts at{" "}

            <time dateTime={h.startUtc}>
              {utc(h.startUtc)}
            </time>

            <div
              className="track"
              aria-hidden="true"
            >
              <i
                style={{
                  left:
                    (100 * h.eventFrame / h.frameCount)
                    + "%"
                }}
              />
            </div>

            Event frame {h.eventFrame}
            {" · "}
            {h.frameCount} total frames
          </section>
        </div>

        {/* Chat copilot */}

        <aside>
          <small>PREVIEW</small>

          <h2>Chat copilot</h2>

          <p role="status">
            Reviewing {id}
          </p>

          <p>
            Chat is unavailable in this preview.
            You can still review the evidence.
          </p>

          <input
            disabled
            aria-label="Message"
            placeholder="Ask about this case"
          />
        </aside>
      </div>

      {/* WebMCP availability */}

      <footer>
        {api
          ? "WebMCP detected via " + api
          : "WebMCP unavailable · Manual review"}
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
