import { useEffect, useState } from "react";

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
      // A blocked browser API should not
      // prevent checking the next candidate.
    }
  }

  return null;
}

// ========================================
// 8. Centralized tool registry
// ========================================

export const tools: readonly Tool[] = [
  // Task 6: queryEvidenceTelemetry
  // Task 7: compareBanTimeline
  // Task 10: draftCommunityAppeal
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
    // Tool registration
    // ====================================

    async function register() {
      // Allow immediate StrictMode cleanup
      // before attempting registration.

      await Promise.resolve();

      if (signal.aborted) {
        return;
      }

      // Prevent duplicate tool definitions.

      const seen = new Set<string>();

      for (const tool of list) {
        // Stop if the component was unmounted.

        if (signal.aborted) {
          return;
        }

        const {
          name,
          execute,
          ...metadata
        } = tool;

        // Skip duplicate names.

        if (seen.has(name)) {
          continue;
        }

        seen.add(name);

        try {
          // Adapt descriptor to the available API.

          const descriptor =
            source === "window.toolManager"
              ? {
                  name,
                  execute,

                  naturalLanguageProperties:
                    metadata
                }
              : tool;

          // Register the tool.

          await host.registerTool(
            descriptor,
            {
              signal
            }
          );

          // Handle unmount during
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

    // Start registration.

    void register();

    // ====================================
    // Cleanup on unmount
    // ====================================

    return () => {
      // Modern cleanup.

      controller.abort();

      // Legacy cleanup.

      owned.forEach(remove);
    };
  }, [list]);

  return status;
}
