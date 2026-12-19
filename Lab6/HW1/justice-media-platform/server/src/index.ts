import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

import {
  protectMutations,
} from "./middleware/auth.middleware.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    methods: [
      "GET",
      "HEAD",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use("/api/v2", protectMutations);

app.use(express.json());

app.get("/api/v2/health", (_req, res) => {
  const isConnected =
    mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: "Server is running",
    database: isConnected
      ? "Connected"
      : "Disconnected",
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
      error instanceof Error
        ? error.name
        : "UnknownError";

    console.error(
      `Server initialization failed: ${errorName}`
    );

    process.exit(1);
  }
}

void startServer();
