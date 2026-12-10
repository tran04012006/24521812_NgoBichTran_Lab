import { telemetry } from "../data";

import {
  QueryEvidenceTelemetryInputSchema,
  queryEvidenceTelemetryInputSchema,
} from "../schemas/toolSchemas";

import {
  calculateTelemetryMetrics,
} from "../utils/evidenceAnalysis";

// Output types

export type TelemetryMetrics = ReturnType<
  typeof calculateTelemetryMetrics
>;

export type QueryEvidenceTelemetryResult =
  | {
      success: true;
      data: TelemetryMetrics & {
        isSimulated: boolean;
      };
    }
  | {
      success: false;
      error: {
        code:
          | "INVALID_INPUT"
          | "EVIDENCE_NOT_FOUND";
        message: string;
      };
    };

// Read-only tool execution

export function queryEvidenceTelemetry(
  input: unknown
): QueryEvidenceTelemetryResult {
  // Step 1: Validate untrusted input.

  const validation =
    QueryEvidenceTelemetryInputSchema.safeParse(
      input
    );

  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "INVALID_INPUT",
        message: validation.error.issues
          .map((issue) => {
            const path =
              issue.path.join(".") || "input";

            return `${path}: ${issue.message}`;
          })
          .join("; "),
      },
    };
  }

  // Step 2: Extract validated evidence ID.

  const { evidenceId } = validation.data;

  // Step 3: Verify evidence exists.

  if (evidenceId !== telemetry.evidenceId) {
    return {
      success: false,
      error: {
        code: "EVIDENCE_NOT_FOUND",
        message:
          `Evidence ${evidenceId} was not found.`,
      },
    };
  }

  // Step 4: Calculate telemetry metrics.

  const metrics = calculateTelemetryMetrics();

  // Step 5: Return structured read-only data.

  return {
    success: true,
    data: {
      ...metrics,
      isSimulated: telemetry.isSimulated,
    },
  };
}

// Tool definition for future WebMCP registration.

export const queryEvidenceTelemetryTool = {
  name: "queryEvidenceTelemetry",

  description:
    "Retrieve FPS stability, vertical weapon " +
    "recoil and network desync metrics for a " +
    "specified evidence ID. This tool is " +
    "read-only and does not modify evidence.",

  inputSchema: queryEvidenceTelemetryInputSchema,

  annotations: {
    readOnlyHint: true,
  },

  execute: queryEvidenceTelemetry,
};
