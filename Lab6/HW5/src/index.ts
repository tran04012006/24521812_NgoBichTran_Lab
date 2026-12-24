import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { scanEnvSecrets } from "./scanner.js";
import { auditWcagRoute } from "./auditWcag.js";
import { proposeA11yPatch } from "./patchA11y.js";

const server = new McpServer({
  name: "homework-5-dev-agent",
  version: "1.0.0"
});

// ==========================================
// TOOL 1: Environment Secret Scanner
// ==========================================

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

// ==========================================
// TOOL 2: Playwright Accessibility Audit
// ==========================================

server.registerTool(
  "audit_wcag_route",
  {
    description:
      "Uses headless Playwright Chromium to navigate to a URL, capture its accessibility tree snapshot, and identify potential accessibility violations. Read-only operation.",

    inputSchema: z.object({
      url: z.string().url().describe(
        "HTTP or HTTPS URL to audit"
      )
    }),

    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  async ({ url }) => {
    try {
      const result = await auditWcagRoute(url);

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
          : "Unknown accessibility audit error";

      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: `Accessibility audit failed: ${message}`
          }
        ]
      };
    }
  }
);

// ==========================================
// TOOL 3: Approval-Protected A11y Patching
// ==========================================

server.registerTool(
  "propose_a11y_patch",
  {
    description:
      "Proposes accessibility source-code changes or applies them after explicit user approval. Supports TypeScript, TSX, JavaScript, JSX, CSS and HTML files. Never apply a patch without approval.",

    inputSchema: z.object({
      filePath: z.string().min(1),
      search: z.string().min(1).max(10000),
      replacement: z.string().max(10000),
      action: z.enum(["propose", "apply"]),
      approval: z.literal("I APPROVE THIS PATCH").optional()
    }),

    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: false
    },

    // Custom approval contract required by this homework.
    _meta: {
      toolApproval: "user-approval"
    }
  },
  async ({
    filePath,
    search,
    replacement,
    action,
    approval
  }) => {
    try {
      const result = await proposeA11yPatch({
        filePath,
        search,
        replacement,
        action,
        approval
      });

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
          : "Unknown patching error";

      return {
        isError: true,
        content: [
          {
            type: "text" as const,
            text: `Accessibility patch failed: ${message}`
          }
        ]
      };
    }
  }
);

// ==========================================
// START MCP SERVER
// ==========================================

async function main() {
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((error) => {
  console.error("MCP server startup failed:", error);
  process.exit(1);
});
