import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { scanEnvSecrets } from "./scanner.js";

const server = new McpServer({
  name: "homework-5-dev-agent",
  version: "1.0.0"
});

server.registerTool(
  "scan_env_secrets",
  {
    description:
      "Scans environment files, configuration files and source directories for potentially leaked credentials using static regular expressions. Read-only operation. Never returns actual secret values.",

    inputSchema: z.object({}),

    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  async () => {
    try {
      const result = await scanEnvSecrets();

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(result, null, 2)
          }
        ],
        structuredContent: { ...result }
      };
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown scanning error";

      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: `Secret scanning failed: ${message}`
          }
        ]
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((error) => {
  console.error("MCP server startup failed:", error);
  process.exit(1);
});
