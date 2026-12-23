import { z } from "zod";

import {
  caseInput,
  type CaseInput
} from "./schemas";

// ========================================
// 1. Shared input validation
// ========================================

export function validateInput<
  S extends z.ZodType
>(
  schema: S,

  raw: unknown
) {
  // Validate external input.

  const parsed = schema.safeParse(raw);

  // Return validated data.

  if (parsed.success) {
    return {
      ok: true,

      data: parsed.data
    } as const;
  }

  // Convert Zod validation issues into
  // standardized field-level errors.

  const issues = parsed.error.issues.map(
    (issue) => ({
      field: issue.path.join(".") || "$",

      code: issue.code,

      message:
        issue.code === "unrecognized_keys"
          ? "Remove unexpected fields."
          : issue.message
    })
  );

  // Return structured validation failure.

  return {
    ok: false,

    error: {
      code: "INVALID_INPUT",

      message: "Check the supplied fields.",

      issues
    }
  } as const;
}

// ========================================
// 2. Shared read-only tool contract
// ========================================

export function readContract<
  S extends z.ZodType
>(
  output: S,

  service: (
    id: CaseInput["caseId"]
  ) => unknown
) {
  return {
    // Generate JSON input schema.

    inputSchema: z.toJSONSchema(caseInput),

    // Generate JSON output schema.

    outputSchema: {
      type: "object",

      ...z.toJSONSchema(output)
    },

    // Read-only behavior.

    annotations: {
      readOnlyHint: true
    } as const,

    // ====================================
    // Shared execution function
    // ====================================

    async execute(raw: unknown) {
      // Validate incoming arguments.

      const input = validateInput(
        caseInput,

        raw
      );

      // Prevent invalid input from reaching
      // the business service.

      if (!input.ok) {
        return input;
      }

      // Execute shared business logic.

      const result = output.safeParse(
        service(input.data.caseId)
      );

      // Return validated service result.

      if (result.success) {
        return result.data;
      }

      // Handle unexpected service output.

      return {
        ok: false,

        error: {
          code: "INVALID_OUTPUT",

          message:
            "Evidence response failed validation."
        }
      } as const;
    }
  };
}
