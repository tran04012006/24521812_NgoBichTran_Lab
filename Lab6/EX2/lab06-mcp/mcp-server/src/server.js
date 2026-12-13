import { McpServer } from "@modelcontextprotocol/server";

export function createServer() {
  const server = new McpServer({
    name: "lab06-web-dev-server",
    version: "1.0.0",
  });

  return server;
}
