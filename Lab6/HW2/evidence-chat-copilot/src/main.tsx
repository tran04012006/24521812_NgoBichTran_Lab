import {
  StrictMode,
  useState
} from "react";

import { createRoot } from "react-dom/client";

import {
  evidenceCases,
  findEvidenceCase
} from "./data/evidence";

import {
  queryEvidenceTelemetry,
  compareBanTimeline
} from "./services/evidence";

import { useWebMCP } from "./webmcp";

import "./style.css";

import {
  ChatCopilot
} from "./ChatCopilot";

// ========================================
// 1. Format UTC timestamp
// ========================================

function utc(iso: string) {
  return (
    iso.slice(0, -1).replace("T", " ") +
    " UTC"
  );
}

// ========================================
// 2. Main application
// ========================================

function App() {
  // Selected case.

  const [id, setId] = useState<string>(
    evidenceCases[0].caseId
  );

  // WebMCP lifecycle.

  const status = useWebMCP();

  // Retrieve selected evidence.

  const entry = findEvidenceCase(id);

  if (!entry) {
    return (
      <p role="alert">
        Case unavailable.
      </p>
    );
  }

  // Retrieve shared service results.

  const telemetry =
    queryEvidenceTelemetry(id);

  const timeline =
    compareBanTimeline(id);

  const {
    banLog,
    handcam: h
  } = entry;

  const t = telemetry.ok
    ? telemetry.data
    : null;

  // Telemetry card data.

  const metrics = t
    ? [
        [
          "Average FPS",
          t.averageFps
        ],

        [
          "FPS stability",
          t.fpsStabilityPercent + "%"
        ],

        [
          "Vertical recoil",
          t.verticalRecoilDegrees + "°"
        ],

        [
          "Desync",
          t.desyncMs + " ms"
        ]
      ]
    : [];

  return (
    <main>

      {/* Dashboard header */}

      <header>
        <div>
          <small>
            CASE REVIEW / MOCK DATA
          </small>

          <h1>
            Evidence dashboard
          </h1>
        </div>

        <label>
          Select case

          <select
            value={id}
            onChange={(e) =>
              setId(e.target.value)
            }
          >
            {evidenceCases.map((c) => (
              <option key={c.caseId}>
                {c.caseId}
              </option>
            ))}
          </select>
        </label>
      </header>

      {/* Telemetry error */}

      {!telemetry.ok && (
        <p role="alert">
          {telemetry.error.message}
        </p>
      )}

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
            <small>
              SERVER LOG
            </small>

            <h2>
              {banLog.reason}
            </h2>

            Ban recorded at{" "}

            <time
              dateTime={banLog.timestampUtc}
            >
              {utc(banLog.timestampUtc)}
            </time>
          </section>

          {/* Handcam evidence */}

          <section>
            <small>
              HANDCAM / METADATA ONLY
            </small>

            <h2>
              {h.frameCount / h.fps} seconds
              at {h.fps} FPS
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
                    (100 * h.eventFrame /
                      h.frameCount) +
                    "%"
                }}
              />
            </div>

            Event frame {h.eventFrame}
            {" · "}
            {h.frameCount} total frames
          </section>

          {/* Timeline analysis */}

          <section aria-live="polite">
            <small>
              TIMELINE / EVENT MINUS BAN
            </small>

            {timeline.ok ? (
              <>
                <h2>
                  {timeline.data.differenceMs} ms
                  {" · "}
                  {timeline.data.frameDifference}
                  {" "}frames
                </h2>

                Event at{" "}

                {utc(
                  timeline.data.handcamTimestamp
                )}
              </>
            ) : (
              <p>
                {timeline.error.message}
              </p>
            )}
          </section>
        </div>

        {/* Interactive chat copilot */}

        <ChatCopilot
          key={id}
          caseId={id}
        />
      </div>

      {/* WebMCP registration status */}

      <footer role="status">
        {status}
      </footer>
    </main>
  );
}

// ========================================
// 3. React entry point
// ========================================

createRoot(
  document.getElementById("root")!
).render(
  <StrictMode>
    <App />
  </StrictMode>
);
