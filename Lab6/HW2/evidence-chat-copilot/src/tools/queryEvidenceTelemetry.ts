import type { z } from "zod";

import type { Tool } from "../webmcp";

import {
  queryEvidenceTelemetry
} from "../services/evidence";

import {
  telemetryOutput,

  type CaseInput
} from "../validation/schemas";

import {
  readContract
} from "../validation/validate";

// ========================================
// 1. TypeScript input type
// ========================================

export type TelemetryInput = CaseInput;

// ========================================
// 2. TypeScript output type
// ========================================

export type TelemetryOutput = z.infer<
  typeof telemetryOutput
>;

// ========================================
// 3. WebMCP tool definition
// ========================================

export const queryEvidenceTelemetryTool = {
  name: "queryEvidenceTelemetry",

  description:
    "Read average FPS, FPS stability (%), " +
    "vertical recoil (degrees) and desync (ms) " +
    "for one mock case.",

  ...readContract(
    telemetryOutput,

    queryEvidenceTelemetry
  )
} satisfies Tool;
