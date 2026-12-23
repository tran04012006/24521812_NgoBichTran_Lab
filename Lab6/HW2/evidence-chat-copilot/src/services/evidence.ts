import { findEvidenceCase } from "../data/evidence";

import type {
  CaseId,
  EvidenceCase,
  Telemetry
} from "../models";

// ========================================
// 1. Structured error messages
// ========================================

const messages = {
  INVALID_ID: "Use a case ID such as CASE-001.",

  NOT_FOUND: "Case not found.",

  INVALID_TELEMETRY: "Invalid telemetry measurements.",

  INVALID_TIME: "Invalid UTC timestamp.",

  INVALID_RECORDING: "Invalid recording or event frame.",

  BEFORE_START: "The ban occurred before recording started.",

  AFTER_END: "The ban occurred at or after the recording ended."
};

// ========================================
// 2. Error code type
// ========================================

type Code = keyof typeof messages;

// ========================================
// 3. Generic result type
// ========================================

export type Result<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: {
        code: Code;
        message: string;
      };
    };

// ========================================
// 4. Error result helper
// ========================================

function fail(code: Code) {
  return {
    ok: false,

    error: {
      code,
      message: messages[code]
    }
  } as const;
}

// ========================================
// 5. Evidence lookup
// ========================================

function lookup(id: unknown): Result<EvidenceCase> {
  if (
    typeof id !== "string" ||
    !/^CASE-[0-9]{3}$/.test(id)
  ) {
    return fail("INVALID_ID");
  }

  const data = findEvidenceCase(id);

  return data
    ? {
        ok: true,
        data
      }
    : fail("NOT_FOUND");
}

// ========================================
// 6. Telemetry retrieval
// ========================================

export function queryEvidenceTelemetry(
  id: unknown
): Result<Telemetry & { caseId: CaseId }> {
  const result = lookup(id);

  if (!result.ok) {
    return result;
  }

  const {
    caseId,
    telemetry: t
  } = result.data;

  if (
    !t ||
    ![
      t.averageFps,
      t.fpsStabilityPercent,
      t.verticalRecoilDegrees,
      t.desyncMs
    ].every(
      (n) => Number.isFinite(n) && n >= 0
    ) ||
    t.fpsStabilityPercent > 100
  ) {
    return fail("INVALID_TELEMETRY");
  }

  return {
    ok: true,

    data: {
      ...t,
      caseId
    }
  };
}

// ========================================
// 7. Timeline result interface
// ========================================

export interface Timeline {
  caseId: CaseId;

  serverBanTimestamp: string;

  handcamTimestamp: string;

  differenceMs: number;

  frameDifference: number;

  recordingFps: number;
}

// ========================================
// 8. UTC timestamp validation
// ========================================

function parseUtc(value: string) {
  const ms = Date.parse(value);

  return Number.isFinite(ms) &&
    new Date(ms).toISOString() === value
    ? ms
    : NaN;
}

// ========================================
// 9. Timeline analysis
// ========================================

export function analyzeTimeline(
  entry: EvidenceCase
): Result<Timeline> {
  const {
    caseId,
    banLog,
    handcam: h
  } = entry;

  // Validate recording metadata.

  if (
    !h ||
    h.fps !== 60 ||
    !Number.isSafeInteger(h.frameCount) ||
    h.frameCount <= 0 ||
    !Number.isSafeInteger(h.eventFrame) ||
    h.eventFrame < 0 ||
    h.eventFrame >= h.frameCount
  ) {
    return fail("INVALID_RECORDING");
  }

  // Parse UTC timestamps.

  const start = parseUtc(h.startUtc);

  const ban = parseUtc(banLog?.timestampUtc);

  // Validate timestamps.

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(ban)
  ) {
    return fail("INVALID_TIME");
  }

  // Calculate elapsed time between
  // recording start and server ban.

  const elapsed = ban - start;

  // Check whether the ban occurred
  // before the recording started.

  if (elapsed < 0) {
    return fail("BEFORE_START");
  }

  // Check whether the ban occurred
  // at or after the recording ended.

  if (elapsed * h.fps >= h.frameCount * 1000) {
    return fail("AFTER_END");
  }

  // Calculate signed difference using
  // frame and millisecond units.

  const delta =
    h.eventFrame * 1000 -
    elapsed * h.fps;

  // Calculate the handcam event timestamp.

  const event = new Date(
    start +
      Math.round(
        h.eventFrame * 1000 / h.fps
      )
  );

  if (!Number.isFinite(event.getTime())) {
    return fail("INVALID_TIME");
  }

  // Return successful analysis.

  return {
    ok: true,

    data: {
      caseId,

      serverBanTimestamp: banLog.timestampUtc,

      handcamTimestamp: event.toISOString(),

      differenceMs: Number(
        (delta / h.fps).toFixed(3)
      ),

      frameDifference: delta / 1000,

      recordingFps: h.fps
    }
  };
}

// ========================================
// 10. Public timeline comparison service
// ========================================

export function compareBanTimeline(
  id: unknown
): Result<Timeline> {
  const result = lookup(id);

  return result.ok
    ? analyzeTimeline(result.data)
    : result;
}
