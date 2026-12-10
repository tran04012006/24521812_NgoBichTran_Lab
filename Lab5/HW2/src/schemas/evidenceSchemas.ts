import { z } from "zod";

// Shared schemas

export const EvidenceIdSchema = z
  .string()
  .regex(/^EVD-\d+$/);

export const PlayerIdSchema = z
  .string()
  .regex(/^PLAYER-\d+$/);

export const CaseIdSchema = z
  .string()
  .regex(/^CASE-\d+$/);

export const TimestampSchema = z.iso.datetime();

export const EventTypeSchema = z.enum([
  "SESSION_STARTED",
  "SUSPICIOUS_ACTIVITY",
  "BAN_ISSUED",
  "SESSION_TERMINATED",
]);

// Telemetry schemas

export const TelemetrySampleSchema = z.strictObject({
  timestamp: TimestampSchema,
  fps: z.number().nonnegative(),
  verticalRecoil: z.number().nonnegative(),
  desyncMs: z.number().nonnegative(),
});

export const TelemetrySchema = z.strictObject({
  evidenceId: EvidenceIdSchema,
  playerId: PlayerIdSchema,
  isSimulated: z.boolean(),
  samples: z.array(TelemetrySampleSchema).min(1),
});

// Server log schemas

export const ServerEventSchema = z.strictObject({
  eventId: z.string().regex(/^LOG-\d+$/),
  eventType: EventTypeSchema,
  timestamp: TimestampSchema,
  description: z.string().min(1),
});

export const ServerLogsSchema = z.strictObject({
  evidenceId: EvidenceIdSchema,
  playerId: PlayerIdSchema,
  isSimulated: z.boolean(),
  source: z.string().min(1),
  events: z.array(ServerEventSchema).min(1),
});

// Handcam schemas

export const HandcamEventSchema = z.strictObject({
  eventId: z.string().regex(/^CAM-\d+$/),
  eventType: EventTypeSchema,
  frameNumber: z.number().int().nonnegative(),
  timestamp: TimestampSchema,
  description: z.string().min(1),
});

export const HandcamSchema = z.strictObject({
  evidenceId: EvidenceIdSchema,
  playerId: PlayerIdSchema,
  isSimulated: z.boolean(),
  source: z.string().min(1),
  fps: z.literal(60),
  durationSeconds: z.number().positive(),
  totalFrames: z.number().int().positive(),
  startTimestamp: TimestampSchema,
  events: z.array(HandcamEventSchema).min(1),
});

// Player schema

export const PlayerSchema = z.strictObject({
  playerId: PlayerIdSchema,
  username: z.string().min(1),
});

// Ban schema

export const BanSchema = z.strictObject({
  banId: z.string().regex(/^BAN-\d+$/),
  reason: z.string().min(1),
  issuedAt: TimestampSchema,
  issuedBy: z.string().min(1),
  status: z.enum([
    "ACTIVE",
    "REVOKED",
    "EXPIRED",
  ]),
});

// Community appeal schema

export const AppealSchema = z.strictObject({
  appealId: z.string().min(1),
  caseId: CaseIdSchema,
  title: z.string().min(1).max(100),
  content: z.string().min(10).max(3000),
  createdAt: TimestampSchema,
  status: z.literal("DRAFT"),
});

// Ban case schema

export const BanCaseSchema = z.strictObject({
  caseId: CaseIdSchema,
  evidenceId: EvidenceIdSchema,
  isSimulated: z.boolean(),
  player: PlayerSchema,
  ban: BanSchema,
  appeals: z.array(AppealSchema),
});
