import { useState } from "react";

export default function App() {
  const [status, setStatus] = useState(
    "Not connected"
  );

  async function checkBackend() {
    try {
      const response = await fetch("/api/health");

      if (!response.ok) {
        throw new Error("Connection failed");
      }

      const data = await response.json();

      setStatus(data.message);
    } catch {
      setStatus("Backend connection failed");
    }
  }

  return (
    <main className="container">
      <h1>Community Appeal Hub</h1>

      <p>Homework 3 — Multi-Room Real-Time Chat</p>

      <p>React 19 + Express 5</p>

      <button onClick={checkBackend}>
        Check Backend Connection
      </button>

      <p role="status">
        Status: {status}
      </p>
    </main>
  );
}
