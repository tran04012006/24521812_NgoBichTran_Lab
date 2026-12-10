import rawTelemetry from "./telemetry.json";
import rawServerLogs from "./serverLogs.json";
import rawHandcam from "./handcam.json";
import rawBanCase from "./banCase.json";

import {
  TelemetrySchema,
  ServerLogsSchema,
  HandcamSchema,
  BanCaseSchema,
} from "../schemas/evidenceSchemas";

import type {
  Telemetry,
  ServerLogs,
  Handcam,
  BanCase,
} from "../types";

// Validate all evidence datasets

export const telemetry: Telemetry =
  TelemetrySchema.parse(rawTelemetry);

export const serverLogs: ServerLogs =
  ServerLogsSchema.parse(rawServerLogs);

export const handcam: Handcam =
  HandcamSchema.parse(rawHandcam);

export const banCase: BanCase =
  BanCaseSchema.parse(rawBanCase);

// Verify consistent evidence IDs

const evidenceIds = [
  telemetry.evidenceId,
  serverLogs.evidenceId,
  handcam.evidenceId,
  banCase.evidenceId,
];

if (new Set(evidenceIds).size !== 1) {
  throw new Error(
    "Evidence ID mismatch between datasets."
  );
}

// Verify consistent player IDs

const playerIds = [
  telemetry.playerId,
  serverLogs.playerId,
  handcam.playerId,
  banCase.player.playerId,
];

if (new Set(playerIds).size !== 1) {
  throw new Error(
    "Player ID mismatch between datasets."
  );
}
