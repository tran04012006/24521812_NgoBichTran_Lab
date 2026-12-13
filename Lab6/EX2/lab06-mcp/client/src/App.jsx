import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    const controller = new AbortController();

    async function checkServer() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/health`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Server unavailable");
        }

        const data = await response.json();

        setStatus(data.message);
      } catch (error) {
        if (error.name !== "AbortError") {
          setStatus("Server disconnected");
        }
      }
    }

    checkServer();

    return () => controller.abort();
  }, []);

  return (
    <main className="container">
      <section className="card">
        <span className="badge">LAB 06</span>

        <h1>Media Upload</h1>

        <p>Signed Direct Media Upload Pipeline</p>

        <div className="status" role="status">
          {status}
        </div>
      </section>
    </main>
  );
}

export default App;
