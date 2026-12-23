import { z } from "zod";

import {
  compareBanTimeline
} from "../services/evidence";

import type { Tool } from "../webmcp";

// ========================================
// 1. Case ID validation
// ========================================

const caseId = z
  .string()
  .regex(/^CASE-[0-9]{3}$/);

// ========================================
// 2. Strict input schema
// ========================================

const input = z.strictObject({
  caseId
});

// ========================================
// 3. UTC timestamp schema
// ========================================

const timestamp = z.iso.datetime({
  precision: 3
});

// ========================================
// 4. Timeline data schema
// ========================================

const data = z.strictObject({
  caseId,

  serverBanTimestamp: timestamp,

  handcamTimestamp: timestamp,

  differenceMs: z.number(),

  frameDifference: z.number(),

  recordingFps: z.literal(60)
});

// ========================================
// 5. Structured output schema
// ========================================

const output = z.discriminatedUnion("ok", [
  // Successful response.

  z.strictObject({
    ok: z.literal(true),

    data
  }),

  // Error response.

  z.strictObject({
    ok: z.literal(false),

    error: z.strictObject({
      code: z.enum([
        "INVALID_INPUT",
        "INVALID_ID",
        "NOT_FOUND",
        "INVALID_TIME",
        "INVALID_RECORDING",
        "BEFORE_START",
        "AFTER_END",
        "INVALID_OUTPUT"
      ]),

      message: z
        .string()
        .min(1)
    })
  })
]);

// ========================================
// 6. TypeScript input and output types
// ========================================

export type TimelineInput = z.infer<
  typeof input
>;

export type TimelineOutput = z.infer<
  typeof output
>;

// ========================================
// 7. WebMCP tool definition
// ========================================

export const compareBanTimelineTool = {
  // Unique tool name.

  name: "compareBanTimeline",

  // Agent-readable description.

  description:
    "Compare the 60 FPS handcam event with the " +
    "server ban for one mock case. " +
    "Offsets are event minus ban in milliseconds " +
    "and frames. Positive means the event " +
    "occurred later. Returns a coverage error " +
    "for an uncovered ban.",

  // Automatically generated JSON input schema.

  inputSchema: z.toJSONSchema(input),

  // Automatically generated JSON output schema.

  outputSchema: {
    type: "object",

    ...z.toJSONSchema(output)
  },

  // Read-only annotation.

  annotations: {
    readOnlyHint: true
  },

  // ======================================
  // 8. Tool execution
  // ======================================

  async execute(
    raw: unknown
  ): Promise<TimelineOutput> {
    // Validate external input.

    const parsed = input.safeParse(raw);

    // Reject invalid arguments.

    if (!parsed.success) {
      return {
        ok: false,

        error: {
          code: "INVALID_INPUT",

          message:
            "Provide only caseId in the format CASE-001."
        }
      };
    }

    // Execute shared timeline analysis service
    // and validate its response.

    const result = output.safeParse(
      compareBanTimeline(parsed.data.caseId)
    );

    // Handle invalid service response.

    if (!result.success) {
      return {
        ok: false,

        error: {
          code: "INVALID_OUTPUT",

          message:
            "The timeline response failed validation."
        }
      };
    }

    // Return validated structured result.

    return result.data;
  }
} satisfies Tool;
