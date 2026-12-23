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
// 4. Plain-text safety constraints
// ========================================

// Single-line appeal titles.
//
// Reject:
// - Angle brackets
// - ASCII control characters
// - Unsupported invisible characters
// - Bidirectional formatting controls
// - Line and paragraph separators
const titleText =
  /^[^<>\x00-\x1F\x7F-\x9F\u200B\u200E\u200F\u2028-\u202E\u2066-\u2069\uFEFF]*$/;

// Multiline appeal reasons.
//
// Permit ordinary line feed characters.
// Reject other unsupported controls.
const bodyText =
  /^[^<>\x00-\x09\x0B-\x1F\x7F-\x9F\u200B\u200E\u200F\u2028-\u202E\u2066-\u2069\uFEFF]*$/;

// ========================================
// 5. Reusable safe text validation
// ========================================

function text(
  limit: number,
  allowed: RegExp
) {
  return z
    .string()
    .min(1)
    .max(limit)
    .regex(
      /\S/,
      "Enter visible text."
    )
    .regex(
      allowed,
      "Remove angle brackets or unsupported control characters."
    );
}

// ========================================
// 6. Strict appeal input schema
// ========================================

export const appealInput = caseInput.extend({
  title: text(
    120,
    titleText
  ),

  reason: text(
    2000,
    bodyText
  )
});

// ========================================
// 7. Appeal JSON input schema
// ========================================

export const appealInputSchema =
  z.toJSONSchema(appealInput);

// ========================================
// 8. Appeal input type
// ========================================

export type AppealInput = z.infer<
  typeof appealInput
>;

// ========================================
// 9. Structured validation issue
// ========================================

const issue = z.strictObject({
  field: z.string(),
  code: z.string(),
  message: z.string()
});

// ========================================
// 10. Shared response schema factory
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
// 11. Telemetry output schema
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
// 12. UTC timestamp schema
// ========================================

const timestamp = z.iso.datetime({
  precision: 3
});

// ========================================
// 13. Timeline output schema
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
