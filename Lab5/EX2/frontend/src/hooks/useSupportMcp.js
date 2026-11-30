import { useEffect, useRef } from "react";

export default function useSupportMcp(postMessageToApi) {
  const postMessageRef = useRef(postMessageToApi);

  useEffect(() => {
    postMessageRef.current = postMessageToApi;
  }, [postMessageToApi]);

  useEffect(() => {
    const modelContext =
      document.modelContext || navigator.modelContext;

    if (!modelContext) {
      console.warn("WebMCP is not supported.");
      return;
    }

    const controller = new AbortController();

    const toolName = "sendSupportMessage";

    const tool = {
      name: toolName,

      description:
        "Send a support message to a chat room after human approval.",

      inputSchema: {
        type: "object",

        properties: {
          roomId: {
            type: "string",
            description: "Destination chat room ID",
          },

          message: {
            type: "string",
            description: "Support message to send",
          },
        },

        required: ["roomId", "message"],
      },

      annotations: {
        readOnlyHint: false,
        consequentialHint: true,
      },

      execute: async ({ roomId, message }, client) => {
        if (
          typeof roomId !== "string" ||
          typeof message !== "string" ||
          !roomId.trim() ||
          !message.trim()
        ) {
          return {
            success: false,
            error: "Room ID and message are required.",
          };
        }

        const prompt =
          `Send a public message?\n\n` +
          `Room: ${roomId}\n\n` +
          `Message: ${message}`;

        let confirmed = false;

        // WebMCP human-in-the-loop interaction.
        if (
          typeof client?.requestUserInteraction === "function"
        ) {
          confirmed = await client.requestUserInteraction(
            () => window.confirm(prompt)
          );
        } else {
          // Compatibility with browsers that do not
          // implement requestUserInteraction.
          confirmed = window.confirm(prompt);
        }

        // Never send a message without human approval.
        if (confirmed !== true) {
          return {
            success: false,
            error: "Action canceled by user.",
          };
        }

        if (
          controller.signal.aborted ||
          client?.signal?.aborted
        ) {
          return {
            success: false,
            error: "Action aborted.",
          };
        }

        try {
          await postMessageRef.current(roomId, message);

          return {
            success: true,
            message: "Support message sent successfully.",
          };
        } catch (error) {
          return {
            success: false,
            error: error.message,
          };
        }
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