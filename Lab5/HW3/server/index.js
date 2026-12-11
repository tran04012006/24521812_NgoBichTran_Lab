import express from "express";

import { connectDatabase, isDatabaseConnected } from "./config/database.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get("/api/health", (req, res) => {
  const databaseConnected = isDatabaseConnected();

  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    message: databaseConnected
      ? "Backend and database are running"
      : "Database is disconnected",
    database: databaseConnected ? "connected" : "disconnected"
  });
});


async function startServer() {
  let startupStage = "Database connection";
  try {
    await connectDatabase();
    startupStage = "HTTP listener startup";
    app.listen(PORT, "127.0.0.1", (error) => {
      if (error) {
        console.error("HTTP listener startup failed:", error.name);
        process.exit(1);
      }
      console.log("Server running at http://127.0.0.1:" + PORT);
    });
  } catch (error) {
    console.error(startupStage + " failed:", error.name);
    process.exit(1);
  }
}

await startServer();
