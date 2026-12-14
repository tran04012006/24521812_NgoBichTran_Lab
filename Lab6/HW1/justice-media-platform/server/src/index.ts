import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
  })
);

app.use(express.json());

app.get("/api/v2/health", (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: "Server is running",
    database: isConnected ? "Connected" : "Disconnected",
  });
});

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log(
        `Server running on http://localhost:${env.PORT}`
      );
    });
  } catch (error: unknown) {
    const errorName =
      error instanceof Error ? error.name : "UnknownError";

    console.error(
      `Database initialization failed: ${errorName}`
    );

    process.exit(1);
  }
}

void startServer();
