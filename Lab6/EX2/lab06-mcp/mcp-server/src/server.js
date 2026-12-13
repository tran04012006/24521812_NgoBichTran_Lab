import { McpServer } from "@modelcontextprotocol/server";

import { registerListFiles } from "./tools/listFiles.js";

import { registerReadFile } from "./tools/readFile.js";

import { registerApplyPatch } from "./tools/applyPatch.js";

export function createServer() {
  const server = new McpServer({
    name: "lab06-web-dev-server",
    version: "1.0.0",
  });

  registerListFiles(server);

  registerReadFile(server);

  registerApplyPatch(server);

  return server;
}
