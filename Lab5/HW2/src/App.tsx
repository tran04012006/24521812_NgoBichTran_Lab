import EvidenceDashboard from
  "./components/EvidenceDashboard";

import ChatCopilot from
  "./components/ChatCopilot";

import ConsentModal from "./components/ConsentModal";

import WebMCPStatus from
  "./components/WebMCPStatus";

import {
  useWebMCP,
} from "./webmcp/useWebMCP";

function App() {
  const {
    status,
    registeredTools,
    error,
  } = useWebMCP();

  return (
    <main className="app workspace">

      <header className="app-header">
        <div>
          <p className="eyebrow">
            HOMEWORK 2 — AGENTIC WEBMCP
          </p>

          <h1>
            Evidence & Chat Copilot
          </h1>

          <p className="muted">
            Dual-interface application for human
            users and browser AI agents.
          </p>
        </div>

        <span className="simulation-badge">
          Simulated Evidence
        </span>
      </header>

      <WebMCPStatus
        status={status}
        registeredTools={registeredTools}
        error={error}
      />

      <div className="workspace-layout">
        <EvidenceDashboard />

        <ChatCopilot />
      </div>

      <ConsentModal />

    </main>
  );
}

export default App;
