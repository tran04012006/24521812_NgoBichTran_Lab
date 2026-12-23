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
  const parsed = schema.safeParse(raw);

  // Return validated input.
  if (parsed.success) {
    return {
      ok: true,
      data: parsed.data
    } as const;
  }

  // Return controlled field-level errors.
  // Avoid exposing raw external values.
  const issues = parsed.error.issues.map(
    (issue) => ({
      field: issue.path.join(".") || "$",
      code: issue.code,
      message:
        issue.code === "unrecognized_keys"
          ? "Remove unexpected fields."
          : "Check the field format and length."
    })
  );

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
// 2. Required read-only result structure
// ========================================

type ReadResult =
  | {
      ok: true;
      data: CaseInput;
    }
  | {
      ok: false;
    };

// ========================================
// 3. Shared read-only tool contract
// ========================================

export function readContract<
  S extends z.ZodType<ReadResult>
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

    // Declare read-only behavior and
    // identify untrusted evidence content.
    annotations: {
      readOnlyHint: true,
      untrustedContentHint: true
    } as const,

    // ====================================
    // 4. Controlled tool execution
    // ====================================

    async execute(raw: unknown) {
      // Validate agent arguments.
      const input = validateInput(
        caseInput,
        raw
      );

      // Reject invalid input immediately.
      if (!input.ok) {
        return input;
      }

      const id = input.data.caseId;

      // Execute the predefined service.
      const result = output.safeParse(
        service(id)
      );

      // Verify successful responses belong
      // to the requested evidence case.
      if (
        result.success &&
        (
          !result.data.ok ||
          result.data.data.caseId === id
        )
      ) {
        return result.data;
      }

      // Reject invalid or mismatched data.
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
