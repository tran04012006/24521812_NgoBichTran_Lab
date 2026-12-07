import telemetry from "./data/telemetry.json";
import serverLogs from "./data/serverLogs.json";
import handcam from "./data/handcam.json";
import banCase from "./data/banCase.json";

export default function App() {
  return (
    <main className="app">
      <h1>Agentic WebMCP Evidence &amp; Chat Copilot</h1>
      <p>Dual-interface application for human users and browser AI agents.</p>

      <section aria-labelledby="evidence-heading">
        <h2 id="evidence-heading">Evidence Data</h2>
        <p>Data source: Simulated evidence</p>
        <p>Evidence ID: {banCase.evidenceId}</p>
        <p>Player ID: {banCase.player.playerId}</p>
        <p>Username: {banCase.player.username}</p>
        <p>Telemetry samples: {telemetry.samples.length}</p>
        <p>Server events: {serverLogs.events.length}</p>
        <p>Handcam events: {handcam.events.length}</p>
        <p>Handcam FPS: {handcam.fps}</p>
        <p>Total frames: {handcam.totalFrames}</p>
        <p>Ban reason: {banCase.ban.reason}</p>
        <p>Ban status: {banCase.ban.status}</p>
        <p>Appeals: {banCase.appeals.length}</p>
      </section>
    </main>
  );
}
