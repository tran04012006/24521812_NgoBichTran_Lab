import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);

const currentDirectory = path.dirname(currentFile);

const serverDirectory = path.resolve(
  currentDirectory,
  "../.."
);

dotenv.config({
  path: path.join(serverDirectory, ".env"),
  quiet: true,
});

export const env = {
  host: process.env.MCP_HOST || "127.0.0.1",

  port: Number(process.env.MCP_PORT || 3001),

  allowedOrigin:
    process.env.MCP_ALLOWED_ORIGIN ||
    "http://localhost:5173",

  projectRoot: path.resolve(
    serverDirectory,
    process.env.PROJECT_ROOT || "../client/src"
  ),
};
