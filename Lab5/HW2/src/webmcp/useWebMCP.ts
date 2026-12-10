import { useEffect, useState } from "react";

import { webMCPTools } from "./toolRegistry";
import { getWebMCPContext } from "./types";
import type { WebMCPContext, WebMCPStatus } from "./types";

// Serialize registration and cleanup across React effect runs.
let lifecycleQueue = Promise.resolve();

function enqueueLifecycle(operation: () => Promise<void>): Promise<void> {
  const pending = lifecycleQueue.then(operation);
  lifecycleQueue = pending.catch(() => {});
  return pending;
}

export function useWebMCP(enabled = true) {
  const [status, setStatus] = useState<WebMCPStatus>("checking");
  const [registeredTools, setRegisteredTools] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRegisteredTools([]);
    setError(null);

    if (!enabled) {
      setStatus("checking");
      return;
    }

    let context: WebMCPContext | null;
    try {
      context = getWebMCPContext();
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof Error ? cause.message : String(cause));
      return;
    }

    if (!context) {
      setStatus("unsupported");
      return;
    }

    const modelContext = context;
    const controller = new AbortController();
    const { signal } = controller;
    const registeredNames: string[] = [];
    let unmounted = false;

    async function cleanupTools() {
      controller.abort();
      const names = registeredNames.splice(0);
      if (modelContext.unregisterTool) {
        for (const name of names) {
          try {
            await modelContext.unregisterTool(name);
          } catch {
            // The registration signal may already have removed the tool.
          }
        }
      }
    }

    const registration = enqueueLifecycle(async () => {
      if (signal.aborted) {
        return;
      }

      setStatus("registering");

      try {
        for (const tool of webMCPTools) {
          await modelContext.registerTool({
            ...tool,
            execute: async (input, executionContext) => {
              signal.throwIfAborted();
              const executionSignal = executionContext?.signal;
              return tool.execute(input, {
                signal: executionSignal ? AbortSignal.any([signal, executionSignal]) : signal,
                requestUserInteraction:
                  executionContext?.requestUserInteraction?.bind(executionContext),
              });
            },
          }, { signal });

          registeredNames.push(tool.name);
          if (signal.aborted) {
            return;
          }

          console.info(`[WebMCP] Registered: ${tool.name}`);
        }

        setRegisteredTools([...registeredNames]);
        setStatus("registered");
        console.info("[WebMCP] All tools registered.");
      } catch (cause) {
        await cleanupTools();

        if (!unmounted) {
          setError(cause instanceof Error ? cause.message : String(cause));
          setStatus("error");
          console.error("[WebMCP] Registration failed:", cause);
        }
      }
    });

    try {
      modelContext.waitForToolsUntil?.(registration);
    } catch {
      // Registration can continue without the optional readiness API.
    }

    return () => {
      unmounted = true;
      controller.abort();
      void enqueueLifecycle(cleanupTools);
    };
  }, [enabled]);

  return { status, registeredTools, error };
}
