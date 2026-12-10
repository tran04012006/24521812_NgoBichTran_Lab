import { z } from "zod";

import {
  EvidenceIdSchema,
  CaseIdSchema,
} from "./evidenceSchemas";

// Tool 1: queryEvidenceTelemetry

export const QueryEvidenceTelemetryInputSchema =
  z.strictObject({
    evidenceId: EvidenceIdSchema,
  });

// Tool 2: compareBanTimeline

export const CompareBanTimelineInputSchema =
  z.strictObject({
    evidenceId: EvidenceIdSchema,
  });

// Tool 3: draftCommunityAppeal

export const DraftCommunityAppealInputSchema =
  z.strictObject({
    caseId: CaseIdSchema,

    title: z
      .string()
      .min(1)
      .max(100)
      .regex(/\S/, "Title cannot be blank"),

    content: z
      .string()
      .min(10)
      .max(3000)
      .regex(/\S/, "Content cannot be blank"),
  });

// Convert Zod schemas into JSON schemas
// for WebMCP tool registration.

export const queryEvidenceTelemetryInputSchema =
  z.toJSONSchema(
    QueryEvidenceTelemetryInputSchema,
    { io: "input" }
  );

export const compareBanTimelineInputSchema =
  z.toJSONSchema(
    CompareBanTimelineInputSchema,
    { io: "input" }
  );

export const draftCommunityAppealInputSchema =
  z.toJSONSchema(
    DraftCommunityAppealInputSchema,
    { io: "input" }
  );
