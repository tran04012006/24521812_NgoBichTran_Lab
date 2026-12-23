import { z } from "zod";

// ========================================
// 1. Shared case ID schema
// ========================================

export const caseIdSchema = z.templateLiteral([
  "CASE-",

  z.string().regex(/^[0-9]{3}$/)
]);

// ========================================
// 2. Shared case input schema
// ========================================

export const caseInput = z.strictObject({
  caseId: caseIdSchema
});

// ========================================
// 3. Shared case input type
// ========================================

export type CaseInput = z.infer<
  typeof caseInput
>;

// ========================================
// 4. Reusable text validation
// ========================================

const text = (limit: number) =>
  z
    .string()
    .min(1)
    .max(limit)
    .regex(/\S/);

// ========================================
// 5. Appeal input schema
// ========================================

export const appealInput = caseInput.extend({
  title: text(120),

  reason: text(2000)
});

// ========================================
// 6. Appeal JSON Schema
// ========================================

export const appealInputSchema =
  z.toJSONSchema(appealInput);

// ========================================
// 7. Appeal input type
// ========================================

export type AppealInput = z.infer<
  typeof appealInput
>;

// ========================================
// 8. Field-level validation issue
// ========================================

const issue = z.strictObject({
  field: z.string(),

  code: z.string(),

  message: z.string()
});

// ========================================
// 9. Shared response schema factory
// ========================================

function response<
  T extends z.ZodType,
  const C extends string[]
>(
  data: T,

  codes: C
) {
  return z.discriminatedUnion("ok", [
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
          "INVALID_OUTPUT",
          "INVALID_ID",
          "NOT_FOUND",

          ...codes
        ]),

        message: z
          .string()
          .min(1),

        issues: z
          .array(issue)
          .optional()
      })
    })
  ]);
}

// ========================================
// 10. Telemetry output schema
// ========================================

export const telemetryOutput = response(
  z.strictObject({
    caseId: caseIdSchema,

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
  }),

  [
    "INVALID_TELEMETRY"
  ]
);

// ========================================
// 11. UTC timestamp schema
// ========================================

const timestamp = z.iso.datetime({
  precision: 3
});

// ========================================
// 12. Timeline output schema
// ========================================

export const timelineOutput = response(
  z.strictObject({
    caseId: caseIdSchema,

    serverBanTimestamp: timestamp,

    handcamTimestamp: timestamp,

    differenceMs: z.number(),

    frameDifference: z.number(),

    recordingFps: z.literal(60)
  }),

  [
    "INVALID_TIME",
    "INVALID_RECORDING",
    "BEFORE_START",
    "AFTER_END"
  ]
);
