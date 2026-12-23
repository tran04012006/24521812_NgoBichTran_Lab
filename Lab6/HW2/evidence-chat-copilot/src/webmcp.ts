import {
  useEffect,
  useState
} from "react";

import {
  queryEvidenceTelemetryTool
} from "./tools/queryEvidenceTelemetry";

import {
  compareBanTimelineTool
} from "./tools/compareBanTimeline";

import {
  draftCommunityAppealTool
} from "./tools/draftCommunityAppeal";

// ========================================
// 1. JSON Schema type
// ========================================

type Schema = Record<string, unknown>;

// ========================================
// 2. WebMCP client interface
// ========================================

export interface ToolClient {
  signal?: AbortSignal;

  requestUserInteraction?<T>(
    ask: () => Promise<T>
  ): Promise<T>;
}

// ========================================
// 3. Shared tool definition
// ========================================

export interface Tool {
  name: string;

  description: string;

  inputSchema: Schema;

  outputSchema: Schema;

  annotations: {
    readOnlyHint: boolean;

    untrustedContentHint?: boolean;
  };

  execute: (
    input: unknown,
    client?: ToolClient
  ) => Promise<unknown>;
}

// ========================================
// 4. Modern ToolManager descriptor
// ========================================

type ManagerTool = Pick<
  Tool,
  "name" | "execute"
> & {
  naturalLanguageProperties: Omit<
    Tool,
    "name" | "execute"
  >;
};

// ========================================
// 5. WebMCP host interface
// ========================================

interface Host {
  registerTool(
    tool: Tool | ManagerTool,

    options: {
      signal: AbortSignal;
    }
  ): void | Promise<void>;

  unregisterTool?(name: string): void;
}

// ========================================
// 6. WebMCP type guard
// ========================================

function isHost(value: unknown): value is Host {
  return (
    typeof value === "object" &&
    value !== null &&
    "registerTool" in value &&
    typeof value.registerTool === "function"
  );
}

// ========================================
// 7. Browser feature detection
// ========================================

export function detectWebMCP() {
  if (typeof window === "undefined") {
    return null;
  }

  const candidates = [
    [
      "window.toolManager",
      window,
      "toolManager"
    ],

    [
      "document.modelContext",
      document,
      "modelContext"
    ],

    [
      "navigator.modelContext",
      navigator,
      "modelContext"
    ]
  ] as const;

  for (const [source, owner, key] of candidates) {
    try {
      if (!(key in owner)) {
        continue;
      }

      const host: unknown = Reflect.get(
        owner,
        key
      );

      if (isHost(host)) {
        return {
          source,
          host
        };
      }
    } catch {
      continue;
    }
  }

  return null;
}

// ========================================
// 8. Centralized WebMCP tool registry
// ========================================

export const tools: readonly Tool[] = [
  // Read-only telemetry retrieval.

  queryEvidenceTelemetryTool,

  // Read-only timeline comparison.

  compareBanTimelineTool,

  // Mutating appeal draft creation.

  draftCommunityAppealTool
];

// ========================================
// 9. WebMCP lifecycle hook
// ========================================

export function useWebMCP(
  list: readonly Tool[] = tools
) {
  const [status, setStatus] = useState(
    "Checking WebMCP…"
  );

  useEffect(() => {
    // Detect available WebMCP API.

    const api = detectWebMCP();

    // Browser fallback.

    if (!api) {
      setStatus(
        "WebMCP unavailable · Manual review"
      );

      return;
    }

    const {
      source,
      host
    } = api;

    // Create lifecycle controller.

    const controller = new AbortController();

    const { signal } = controller;

    // Track successfully registered tools.

    const owned = new Set<string>();

    // ====================================
    // Legacy cleanup helper
    // ====================================

    function remove(name: string) {
      try {
        host.unregisterTool?.(name);
      } catch (error) {
        console.warn(
          "WebMCP cleanup failed",

          name,

          error
        );
      }
    }

    // ====================================
    // Automatic registration
    // ====================================

    async function register() {
      // Handle immediate StrictMode cleanup.

      await Promise.resolve();

      // Prevent duplicate registrations.

      const seen = new Set<string>();

      for (const tool of list) {
        if (signal.aborted) {
          return;
        }

        const {
          name,
          execute,
          ...metadata
        } = tool;

        // Skip duplicated names.

        if (seen.has(name)) {
          continue;
        }

        seen.add(name);

        try {
          // Adapt tool descriptor to browser API.

          const descriptor =
            source === "window.toolManager"
              ? {
                  name,

                  execute,

                  naturalLanguageProperties:
                    metadata
                }
              : tool;

          // Register current tool.

          await host.registerTool(
            descriptor,

            {
              signal
            }
          );

          // Handle component unmount during
          // asynchronous registration.

          if (signal.aborted) {
            remove(name);

            return;
          }

          // Track successful registration.

          owned.add(name);
        } catch (error) {
          if (!signal.aborted) {
            console.warn(
              "WebMCP registration failed",

              name,

              error
            );
          }
        }
      }

      // Update registration status.

      if (!signal.aborted) {
        setStatus(
          source +
            " · " +
            owned.size +
            "/" +
            seen.size +
            " tools registered"
        );
      }
    }

    // Start automatic tool registration.

    void register();

    // ====================================
    // Cleanup on component unmount
    // ====================================

    return () => {
      controller.abort();

      owned.forEach(remove);
    };
  }, [list]);

  return status;
}
