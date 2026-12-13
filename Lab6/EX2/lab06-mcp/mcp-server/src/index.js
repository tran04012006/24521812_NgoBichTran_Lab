import { serveStdio } from "@modelcontextprotocol/server/stdio";

import "./config/env.js";

import { createServer } from "./server.js";

async function main() {
  console.error("Starting Lab 06 MCP Server...");

  await serveStdio(createServer);
}

main().catch((error) => {
  console.error("MCP server startup failed:", error.message);

  process.exitCode = 1;
});
