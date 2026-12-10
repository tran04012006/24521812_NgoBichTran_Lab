import {
  telemetry,
  serverLogs,
  handcam,
  banCase,
} from "./data";

import {
  QueryEvidenceTelemetryInputSchema,
  CompareBanTimelineInputSchema,
  DraftCommunityAppealInputSchema,
} from "./schemas/toolSchemas";

// Development-only validation checks

if (import.meta.env.DEV) {
  const validTelemetry =
    QueryEvidenceTelemetryInputSchema.safeParse({
      evidenceId: "EVD-001",
    });

  const invalidTelemetry =
    QueryEvidenceTelemetryInputSchema.safeParse({
      evidenceId: 123,
    });

  const validTimeline =
    CompareBanTimelineInputSchema.safeParse({
      evidenceId: "EVD-001",
    });

  const invalidTimeline =
    CompareBanTimelineInputSchema.safeParse({});

  const validAppeal =
    DraftCommunityAppealInputSchema.safeParse({
      caseId: "CASE-001",
      title: "Request for ban review",
      content:
        "Please review the telemetry and handcam evidence.",
    });

  const invalidAppeal =
    DraftCommunityAppealInputSchema.safeParse({
      caseId: "CASE-001",
      title: "",
      content: "Short",
    });

  const unexpectedProperty =
    DraftCommunityAppealInputSchema.safeParse({
      caseId: "CASE-001",
      title: "Request for ban review",
      content:
        "Please review the telemetry and handcam evidence.",
      bypassConsent: true,
    });

  console.table([
    {
      test: "Valid telemetry input",
      passed: validTelemetry.success,
    },
    {
      test: "Invalid telemetry input rejected",
      passed: !invalidTelemetry.success,
    },
    {
      test: "Valid timeline input",
      passed: validTimeline.success,
    },
    {
      test: "Missing timeline input rejected",
      passed: !invalidTimeline.success,
    },
    {
      test: "Valid appeal input",
      passed: validAppeal.success,
    },
    {
      test: "Invalid appeal input rejected",
      passed: !invalidAppeal.success,
    },
    {
      test: "Unexpected property rejected",
      passed: !unexpectedProperty.success,
    },
  ]);
}

function App() {
  return (
    <main className="app">
      <h1>
        Agentic WebMCP Evidence & Chat Copilot
      </h1>

      <p>
        Dual-interface application for human users
        and browser AI agents.
      </p>

      <h2>Evidence Data</h2>

      <p style={{ color: "#22c55e" }}>
        All evidence datasets validated successfully.
      </p>

      <p>Data source: Simulated evidence</p>

      <p>Evidence ID: {banCase.evidenceId}</p>

      <p>Player ID: {banCase.player.playerId}</p>

      <p>Username: {banCase.player.username}</p>

      <p>
        Telemetry samples: {telemetry.samples.length}
      </p>

      <p>
        Server events: {serverLogs.events.length}
      </p>

      <p>
        Handcam events: {handcam.events.length}
      </p>

      <p>Handcam FPS: {handcam.fps}</p>

      <p>Total frames: {handcam.totalFrames}</p>

      <p>Ban reason: {banCase.ban.reason}</p>

      <p>Ban status: {banCase.ban.status}</p>

      <p>Appeals: {banCase.appeals.length}</p>

      <h2>WebMCP Input Schemas</h2>

      <p>queryEvidenceTelemetry: Ready</p>

      <p>compareBanTimeline: Ready</p>

      <p>draftCommunityAppeal: Ready</p>
    </main>
  );
}

export default App;
