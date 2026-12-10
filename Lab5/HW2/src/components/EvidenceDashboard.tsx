import { useState } from "react";

import {
  telemetry,
  handcam,
  banCase,
} from "../data";

import {
  calculateTelemetryMetrics,
  calculateTimelineComparison,
} from "../utils/evidenceAnalysis";

const metrics = calculateTelemetryMetrics();

const timeline = calculateTimelineComparison();

function formatTimestamp(
  timestamp: string | null
): string {
  if (!timestamp) {
    return "Not available";
  }

  return new Date(timestamp)
    .toISOString()
    .slice(11, 23);
}

function formatEventType(
  eventType: string
): string {
  return eventType.replaceAll("_", " ");
}

function EvidenceDashboard() {
  const [selectedFrame, setSelectedFrame] =
    useState(0);

  const currentTime =
    selectedFrame / handcam.fps;

  const currentEvent = [...handcam.events]
    .reverse()
    .find(
      (event) =>
        event.frameNumber <= selectedFrame
    );

  const metricCards = [
    {
      label: "Average FPS",
      value: metrics.averageFps.toFixed(1),
      detail:
        `Min: ${metrics.minFps} | ` +
        `Max: ${metrics.maxFps}`,
    },
    {
      label: "FPS Standard Deviation",
      value:
        metrics.fpsStandardDeviation.toFixed(2),
      detail: "Lower means more stable FPS",
    },
    {
      label: "Average Vertical Recoil",
      value:
        `${metrics.averageVerticalRecoil.toFixed(2)}°`,
      detail:
        `Max: ${metrics.maxVerticalRecoil.toFixed(2)}°`,
    },
    {
      label: "Average Desync",
      value:
        `${metrics.averageDesyncMs.toFixed(1)} ms`,
      detail:
        `Max: ${metrics.maxDesyncMs} ms`,
    },
  ];

  return (
    <div className="evidence-dashboard">

      {/* Player and ban information */}

      <section className="panel">
        <div className="section-heading">
          <h2>Ban Case Information</h2>

          <span className="status-badge">
            {banCase.ban.status}
          </span>
        </div>

        <div className="case-grid">
          <div>
            <span>Case ID</span>
            <strong>{banCase.caseId}</strong>
          </div>

          <div>
            <span>Evidence ID</span>
            <strong>{banCase.evidenceId}</strong>
          </div>

          <div>
            <span>Player ID</span>
            <strong>
              {banCase.player.playerId}
            </strong>
          </div>

          <div>
            <span>Username</span>
            <strong>
              {banCase.player.username}
            </strong>
          </div>

          <div>
            <span>Ban ID</span>
            <strong>{banCase.ban.banId}</strong>
          </div>

          <div>
            <span>Ban Time (UTC)</span>
            <strong>
              {formatTimestamp(
                banCase.ban.issuedAt
              )}
            </strong>
          </div>

          <div>
            <span>Ban Reason</span>
            <strong>{banCase.ban.reason}</strong>
          </div>

          <div>
            <span>Issued By</span>
            <strong>
              {banCase.ban.issuedBy}
            </strong>
          </div>
        </div>
      </section>

      {/* Telemetry metrics */}

      <section className="panel">
        <div className="section-heading">
          <h2>Evidence Telemetry</h2>

          <span className="muted">
            {metrics.sampleCount} samples
          </span>
        </div>

        <div className="metrics-grid">
          {metricCards.map((metric) => (
            <article
              className="metric-card"
              key={metric.label}
            >
              <p>{metric.label}</p>

              <strong>{metric.value}</strong>

              <small>{metric.detail}</small>
            </article>
          ))}
        </div>
      </section>

      {/* FPS visualization */}

      <section className="panel">
        <h2>FPS Stability</h2>

        <div className="fps-chart">
          {telemetry.samples.map(
            (sample, index) => (
              <div
                className="fps-column"
                key={sample.timestamp}
              >
                <span className="fps-value">
                  {sample.fps}
                </span>

                <div className="fps-track">
                  <div
                    className="fps-bar"
                    style={{
                      height: `${
                        (sample.fps /
                          (metrics.maxFps || 1)) *
                        100
                      }%`,
                    }}
                  />
                </div>

                <span className="fps-label">
                  {index}s
                </span>
              </div>
            )
          )}
        </div>

        <p className="muted">
          FPS standard deviation:{" "}
          {metrics.fpsStandardDeviation.toFixed(2)}
        </p>
      </section>

      {/* Simulated handcam evidence */}

      <section className="panel">
        <div className="section-heading">
          <h2>Handcam POV Evidence</h2>

          <span className="simulation-badge">
            Simulated · {handcam.fps} FPS · {handcam.totalFrames} frames
          </span>
        </div>

        <div className="handcam-viewer" aria-live="polite">
          <h3>Frame {selectedFrame}</h3>

          <strong>
            {currentEvent
              ? formatEventType(
                  currentEvent.eventType
                )
              : "NO EVENT"}
          </strong>

          <p>
            {currentEvent?.description ??
              "No event recorded."}
          </p>

          <span>
            {currentTime.toFixed(3)}s /{" "}
            {handcam.durationSeconds.toFixed(3)}s
          </span>
        </div>

        <label
          className="frame-label"
          htmlFor="frame-slider"
        >
          Select evidence frame
        </label>

        <input
          id="frame-slider"
          className="frame-slider"
          type="range"
          min={0}
          max={handcam.totalFrames - 1}
          value={selectedFrame}
          onChange={(event) =>
            setSelectedFrame(
              Number(event.target.value)
            )
          }
        />

        <div className="frame-actions">
          {handcam.events.map((event) => (
            <button
              type="button"
              key={event.eventId}
              onClick={() =>
                setSelectedFrame(
                  event.frameNumber
                )
              }
            >
              {formatEventType(event.eventType)}
            </button>
          ))}
        </div>

        <p className="muted">
          This viewer displays timestamped handcam metadata.
        </p>
      </section>

      {/* Ban timeline comparison */}

      <section className="panel">
        <h2>Ban Timeline Comparison</h2>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Server Time (UTC)</th>
                <th>Handcam Time (UTC)</th>
                <th>Frame</th>
                <th>Difference</th>
              </tr>
            </thead>

            <tbody>
              {timeline.map((event) => (
                <tr key={event.eventId}>
                  <td>
                    {formatEventType(
                      event.eventType
                    )}
                  </td>

                  <td>
                    {formatTimestamp(
                      event.serverTimestamp
                    )}
                  </td>

                  <td>
                    {formatTimestamp(
                      event.handcamTimestamp
                    )}
                  </td>

                  <td>
                    {event.frameNumber ?? "N/A"}
                  </td>

                  <td className="difference">
                    {event.differenceMs === null
                      ? "N/A"
                      : `${
                          event.differenceMs > 0
                            ? "+"
                            : ""
                        }${event.differenceMs} ms`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="muted">
          Difference = handcam timestamp minus
          server timestamp.
        </p>

      </section>
    </div>
  );
}

export default EvidenceDashboard;
