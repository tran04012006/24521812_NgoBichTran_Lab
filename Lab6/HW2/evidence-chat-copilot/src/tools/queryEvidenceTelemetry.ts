import { z } from "zod";

import {
  queryEvidenceTelemetry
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
// 3. Telemetry data schema
// ========================================

const data = z.strictObject({
  caseId,

  averageFps: z
    .number()
    .nonnegative(),

  fpsStabilityPercent: z
    .number()
    .min(0)
    .max(100),

  verticalRecoilDegrees: z
    .number()
    .nonnegative(),

  desyncMs: z
    .number()
    .nonnegative()
});

// ========================================
// 4. Structured output schema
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
        "INVALID_TELEMETRY"
      ]),

      message: z.string()
    })
  })
]);

// ========================================
// 5. TypeScript input and output types
// ========================================

export type TelemetryInput = z.infer<
  typeof input
>;

export type TelemetryOutput = z.infer<
  typeof output
>;

// ========================================
// 6. WebMCP tool definition
// ========================================

export const queryEvidenceTelemetryTool = {
  // Unique tool name.

  name: "queryEvidenceTelemetry",

  // Agent-readable description.

  description:
    "Read average FPS, FPS stability (%), " +
    "vertical recoil (degrees) and desync (ms) " +
    "for one mock case such as CASE-001.",

  // Automatically generated JSON input schema.

  inputSchema: z.toJSONSchema(input),

  // Automatically generated JSON output schema.

  outputSchema: {
    type: "object",

    ...z.toJSONSchema(output)
  },

  // Read-only tool annotation.

  annotations: {
    readOnlyHint: true
  },

  // ======================================
  // 7. Tool execution
  // ======================================

  async execute(
    raw: unknown
  ): Promise<TelemetryOutput> {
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

    // Extract validated arguments.

    const args: TelemetryInput = parsed.data;

    // Execute shared business logic
    // and validate the response.

    const result = output.safeParse(
      queryEvidenceTelemetry(args.caseId)
    );

    // Handle invalid service response.

    if (!result.success) {
      return {
        ok: false,

        error: {
          code: "INVALID_TELEMETRY",

          message:
            "The telemetry response failed validation."
        }
      };
    }

    // Return validated structured result.

    return result.data;
  }
} satisfies Tool;
