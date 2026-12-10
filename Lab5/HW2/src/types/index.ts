import type { z } from "zod";

import type {
  TelemetrySampleSchema,
  TelemetrySchema,
  ServerEventSchema,
  ServerLogsSchema,
  HandcamEventSchema,
  HandcamSchema,
  PlayerSchema,
  BanSchema,
  AppealSchema,
  BanCaseSchema,
  EventTypeSchema,
} from "../schemas/evidenceSchemas";

import type {
  QueryEvidenceTelemetryInputSchema,
  CompareBanTimelineInputSchema,
  DraftCommunityAppealInputSchema,
} from "../schemas/toolSchemas";

// Evidence types

export type TelemetrySample = z.infer<
  typeof TelemetrySampleSchema
>;

export type Telemetry = z.infer<
  typeof TelemetrySchema
>;

export type ServerEvent = z.infer<
  typeof ServerEventSchema
>;

export type ServerLogs = z.infer<
  typeof ServerLogsSchema
>;

export type HandcamEvent = z.infer<
  typeof HandcamEventSchema
>;

export type Handcam = z.infer<
  typeof HandcamSchema
>;

export type Player = z.infer<
  typeof PlayerSchema
>;

export type Ban = z.infer<
  typeof BanSchema
>;

export type Appeal = z.infer<
  typeof AppealSchema
>;

export type BanCase = z.infer<
  typeof BanCaseSchema
>;

export type EventType = z.infer<
  typeof EventTypeSchema
>;

// WebMCP input types

export type QueryEvidenceTelemetryInput = z.infer<
  typeof QueryEvidenceTelemetryInputSchema
>;

export type CompareBanTimelineInput = z.infer<
  typeof CompareBanTimelineInputSchema
>;

export type DraftCommunityAppealInput = z.infer<
  typeof DraftCommunityAppealInputSchema
>;
