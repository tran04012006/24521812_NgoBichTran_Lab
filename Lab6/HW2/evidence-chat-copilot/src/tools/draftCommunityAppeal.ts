import { z } from "zod";

import type {
  Tool,
  ToolClient
} from "../webmcp";

import {
  appealInput,
  appealInputSchema
} from "../validation/schemas";

import {
  requestAppealConsent
} from "../consent/appealConsent";

// ========================================
// 1. Strict appeal draft schema
// ========================================

export const draftSchema = appealInput.extend({
  draftId: z.uuidv4(),

  createdAtUtc: z.iso.datetime({
    precision: 3
  }),

  status: z.literal("draft")
});

// ========================================
// 2. Structured error codes
// ========================================

const errorCode = z.enum([
  "INVALID_INPUT",

  "NOT_FOUND",

  "CONSENT_BUSY",

  "CONSENT_UNAVAILABLE",

  "CANCELLED",

  "ABORTED",

  "TIMEOUT",

  "CONSENT_FAILED",

  "ID_UNAVAILABLE",

  "ID_CONFLICT",

  "INVALID_OUTPUT",

  "STORAGE_FAILED"
]);

// ========================================
// 3. Strict output schema
// ========================================

const output = z.discriminatedUnion("ok", [
  // Successful draft creation.

  z.strictObject({
    ok: z.literal(true),

    data: draftSchema
  }),

  // Failed draft creation.

  z.strictObject({
    ok: z.literal(false),

    error: z.strictObject({
      code: errorCode,

      message: z
        .string()
        .min(1),

      issues: z
        .array(
          z.strictObject({
            field: z.string(),

            code: z.string(),

            message: z.string()
          })
        )
        .optional()
    })
  })
]);

// ========================================
// 4. TypeScript output type
// ========================================

export type DraftResult = z.infer<
  typeof output
>;

// ========================================
// 5. LocalStorage key prefix
// ========================================

export const draftPrefix =
  "evidence-copilot:appeal:v1:";

// ========================================
// 6. Structured failure helper
// ========================================

function fail(
  code: z.infer<typeof errorCode>,

  message: string
): DraftResult {
  return {
    ok: false,

    error: {
      code,
      message
    }
  };
}

// ========================================
// 7. WebMCP tool definition
// ========================================

export const draftCommunityAppealTool = {
  // Unique tool name.

  name: "draftCommunityAppeal",

  // Agent-readable description.

  description:
    "Save one community appeal draft locally " +
    "after explicit user approval. " +
    "No appeal is submitted.",

  // Reuse Task 8 input schema.

  inputSchema: appealInputSchema,

  // Generate JSON output schema.

  outputSchema: {
    type: "object",

    ...z.toJSONSchema(output)
  },

  // State-changing tool annotations.

  annotations: {
    readOnlyHint: false,

    untrustedContentHint: true
  },

  // ======================================
  // 8. Asynchronous tool execution
  // ======================================

  async execute(
    raw: unknown,

    client?: ToolClient
  ): Promise<DraftResult> {
    // ====================================
    // 8.1. Request mandatory consent
    // ====================================

    let consent: Awaited<
      ReturnType<typeof requestAppealConsent>
    >;

    try {
      consent = await requestAppealConsent(
        raw,

        client
      );
    } catch {
      return fail(
        "CONSENT_FAILED",

        "Could not verify approval."
      );
    }

    // ====================================
    // 8.2. Reject unauthorized operations
    // ====================================

    if (!consent.ok) {
      const denied = output.safeParse(
        consent
      );

      return denied.success
        ? denied.data
        : fail(
            "INVALID_OUTPUT",

            "Invalid consent response."
          );
    }

    // ====================================
    // 8.3. Generate unique draft ID
    // ====================================

    let draftId: string;

    try {
      draftId = crypto.randomUUID();
    } catch {
      return fail(
        "ID_UNAVAILABLE",

        "Could not generate a draft ID."
      );
    }

    // ====================================
    // 8.4. Construct approved draft
    // ====================================

    const result = output.safeParse({
      ok: true,

      data: {
        // Use the exact approved snapshot.

        ...consent.data,

        // Application-managed properties.

        draftId,

        createdAtUtc:
          new Date().toISOString(),

        status: "draft"
      }
    });

    // ====================================
    // 8.5. Validate before persistence
    // ====================================

    if (
      !result.success ||
      !result.data.ok
    ) {
      return fail(
        "INVALID_OUTPUT",

        "Draft validation failed."
      );
    }

    // ====================================
    // 8.6. Persist approved draft
    // ====================================

    try {
      const key = draftPrefix + draftId;

      // Prevent accidental overwrites.

      if (localStorage.getItem(key) !== null) {
        return fail(
          "ID_CONFLICT",

          "An existing draft has this ID."
        );
      }

      // Recheck cancellation immediately
      // before committing the state change.

      if (client?.signal?.aborted) {
        return fail(
          "ABORTED",

          "The request was cancelled."
        );
      }

      // Commit the approved state change.

      localStorage.setItem(
        key,

        JSON.stringify(result.data.data)
      );

      // Return successful structured result.

      return result.data;
    } catch {
      return fail(
        "STORAGE_FAILED",

        "Could not save the draft in this browser."
      );
    }
  }
} satisfies Tool;
