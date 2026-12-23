import type { z } from "zod";

import type { Tool } from "../webmcp";

import {
  compareBanTimeline
} from "../services/evidence";

import {
  timelineOutput,

  type CaseInput
} from "../validation/schemas";

import {
  readContract
} from "../validation/validate";

// ========================================
// 1. TypeScript input type
// ========================================

export type TimelineInput = CaseInput;

// ========================================
// 2. TypeScript output type
// ========================================

export type TimelineOutput = z.infer<
  typeof timelineOutput
>;

// ========================================
// 3. WebMCP tool definition
// ========================================

export const compareBanTimelineTool = {
  name: "compareBanTimeline",

  description:
    "Compare a 60 FPS handcam event with the " +
    "server ban. Offsets are event minus ban " +
    "in milliseconds and frames. " +
    "Report missing coverage.",

  ...readContract(
    timelineOutput,

    compareBanTimeline
  )
} satisfies Tool;
