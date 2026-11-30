import { useEffect, useRef } from "react";

export default function useEvidenceMcp(clips = []) {
  const clipsRef = useRef(clips);

  useEffect(() => {
    clipsRef.current = clips;
  }, [clips]);

  useEffect(() => {
    const modelContext =
      document.modelContext || navigator.modelContext;

    if (!modelContext) {
      console.warn("WebMCP is not supported.");
      return;
    }

    const controller = new AbortController();

    const toolName = "searchEvidenceClips";

    const tool = {
      name: toolName,

      description:
        "Query FPS telemetry and handcam clips by player",

      inputSchema: {
        type: "object",

        properties: {
          player: {
            type: "string",
            description: "Player name",
          },
        },

        required: ["player"],
      },

      annotations: {
        readOnlyHint: true,
      },

      execute: async ({ player }) => {
        const keyword = player.trim().toLowerCase();

        return clipsRef.current.filter((clip) =>
          String(clip.player ?? "")
            .toLowerCase()
            .includes(keyword)
        );
      },
    };

    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted) return;

        return modelContext.registerTool(tool, {
          signal: controller.signal,
        });
      })
      .catch((error) => {
        console.error("WebMCP registration failed:", error);
      });

    return () => {
      controller.abort();

      if (
        typeof modelContext.unregisterTool === "function"
      ) {
        modelContext.unregisterTool(toolName);
      }
    };
  }, []);
}