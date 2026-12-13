import fs from "node:fs/promises";

import * as z from "zod/v4";

import { resolveSafePath } from "../utils/fileAccess.js";

export function registerReadFile(server) {
  server.registerTool(
    "readFile",

    {
      description:
        "Read a frontend source file using a relative path returned by listFiles.",

      inputSchema: z.object({
        filePath: z
          .string()
          .trim()
          .min(1)
          .describe("Relative source file path, such as App.jsx"),
      }),

      outputSchema: z.object({
        filePath: z.string(),

        content: z.string(),

        lineCount: z.number().int().nonnegative(),
      }),
    },

    async ({ filePath }) => {
      try {
        const safePath = await resolveSafePath(filePath);

        const content = await fs.readFile(
          safePath,
          "utf8"
        );

        const lineCount =
          content.length === 0
            ? 0
            : content.split(/\r?\n/).length;

        const result = {
          filePath,
          content,
          lineCount,
        };

        return {
          content: [
            {
              type: "text",
              text: content,
            },
          ],

          structuredContent: result,
        };
      } catch (error) {
        console.error("readFile failed:", error.message);

        let message = "Unable to read the requested file.";

        if (error.code === "ENOENT") {
          message = "File not found.";
        } else if (!error.code) {
          message = error.message;
        }

        return {
          isError: true,

          content: [
            {
              type: "text",
              text: message,
            },
          ],
        };
      }
    }
  );
}
