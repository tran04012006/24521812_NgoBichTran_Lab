import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

import * as z from "zod/v4";

import { resolveSafePath } from "../utils/fileAccess.js";
import { createPatchId, consumeApproval, withPatchLock } from "../utils/approval.js";

async function verifySource(filePath, safePath, originalBytes) {
  if (
    await resolveSafePath(filePath) !== safePath ||
    !(await fs.readFile(safePath)).equals(originalBytes)
  ) {
    throw new Error("The file changed. Generate a new preview.");
  }
}

async function writePatch(filePath, safePath, originalBytes, updatedContent, patchId) {
  await withPatchLock(safePath, async () => {
    await verifySource(filePath, safePath, originalBytes);
    if (!(await consumeApproval(patchId))) {
      throw new Error("Human approval is required or has expired.");
    }

    const { mode } = await fs.stat(safePath);
    const staged = path.join(path.dirname(safePath), `.${randomUUID()}.tmp`);
    const handle = await fs.open(staged, "wx", mode & 0o777);
    try {
      try {
        await handle.writeFile(updatedContent, "utf8");
        await handle.chmod(mode & 0o777);
      } finally {
        await handle.close();
      }
      await verifySource(filePath, safePath, originalBytes);
      await fs.rename(staged, safePath);
    } finally {
      await fs.rm(staged, { force: true });
    }
  });
}

export function registerApplyPatch(server) {
  server.registerTool(
    "applyPatch",
    {
      description:
        "Preview or apply a targeted source code replacement with separate human approval.",
      inputSchema: z.strictObject({
        filePath: z.string().trim().min(1).describe("Relative source file path"),
        oldText: z.string().min(1).describe("Exact original text to replace"),
        newText: z.string().describe("Replacement source code"),
        mode: z.enum(["preview", "apply"]).default("preview"),
      }),
      outputSchema: z.object({
        filePath: z.string(),
        patchId: z.string(),
        status: z.enum(["pending_approval", "applied"]),
        oldText: z.string(),
        newText: z.string(),
        message: z.string(),
      }),
    },
    async ({ filePath, oldText, newText, mode }) => {
      try {
        const safePath = await resolveSafePath(filePath);
        const originalBytes = await fs.readFile(safePath);
        const originalContent = originalBytes.toString("utf8");

        if (!Buffer.from(originalContent, "utf8").equals(originalBytes)) {
          throw new Error("The source file must contain valid UTF-8.");
        }
        if (oldText === newText) {
          throw new Error("The replacement must change the source code.");
        }

        const firstIndex = originalContent.indexOf(oldText);
        if (firstIndex === -1) throw new Error("Original text was not found.");
        if (originalContent.indexOf(oldText, firstIndex + 1) !== -1) {
          throw new Error("Multiple matches found. Provide more context.");
        }

        const patchId = createPatchId(safePath, originalContent, oldText, newText);
        const apply = mode === "apply";
        if (apply) {
          const updatedContent =
            originalContent.slice(0, firstIndex) +
            newText +
            originalContent.slice(firstIndex + oldText.length);
          await writePatch(filePath, safePath, originalBytes, updatedContent, patchId);
        }

        const result = {
          filePath,
          patchId,
          status: apply ? "applied" : "pending_approval",
          oldText,
          newText,
          message: apply
            ? "Patch applied successfully."
            : "Review the patch and approve it locally before applying.",
        };

        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          structuredContent: result,
        };
      } catch (error) {
        console.error("applyPatch failed:", error.message);

        let message = "Unable to apply the requested patch.";
        if (error.code === "ENOENT") message = "File not found.";
        else if (!error.code) message = error.message;

        return {
          isError: true,
          content: [{ type: "text", text: message }],
        };
      }
    }
  );
}
