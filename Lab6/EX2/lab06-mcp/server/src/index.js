import express from "express";
import cors from "cors";

import { env } from "./config/env.js";

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: env.clientUrl,
  })
);

app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Lab 06 API is running",
  });
});

app.listen(env.port, () => {
  console.log(
    `Server running at http://localhost:${env.port}`
  );
});
