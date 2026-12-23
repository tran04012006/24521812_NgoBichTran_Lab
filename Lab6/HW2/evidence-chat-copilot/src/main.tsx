import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { detectWebMCP } from "./webmcp";
import "./style.css";

function App() {
  const api = detectWebMCP();

  return (
    <main>
      <small>HOMEWORK 2 / CASE REVIEW</small>
      <h1>Evidence &amp; Chat Copilot</h1>
      <p role="status">
        {api
          ? `WebMCP detected via ${api}. No tools registered yet.`
          : "WebMCP unavailable. Manual review mode."}
      </p>
      <div className="panels">
        <section>
          <h2>Evidence</h2>
          <p>No case loaded. Telemetry and timeline will appear here.</p>
        </section>
        <section>
          <h2>Chat copilot</h2>
          <p>Load a case before asking about evidence.</p>
        </section>
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
