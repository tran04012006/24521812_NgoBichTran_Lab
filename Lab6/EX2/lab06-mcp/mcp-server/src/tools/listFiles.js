import * as z from "zod/v4";

import { getProjectFiles } from "../utils/fileAccess.js";

export function registerListFiles(server) {
  server.registerTool(
    "listFiles",

    {
      description:
        "List available frontend source files relative to the project root.",

      inputSchema: z.object({}),

      outputSchema: z.object({
        files: z.array(z.string()),

        count: z.number().int().nonnegative(),
      }),
    },

    async () => {
      try {
        const files = await getProjectFiles();

        const result = {
          files,
          count: files.length,
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],

          structuredContent: result,
        };
      } catch (error) {
        console.error("listFiles failed:", error.message);

        return {
          isError: true,

          content: [
            {
              type: "text",
              text: "Unable to list project files.",
            },
          ],
        };
      }
    }
  );
}
