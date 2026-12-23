import type { EvidenceCase } from "../models";

export const evidenceCases = [
  {
    caseId: "CASE-001",

    telemetry: {
      averageFps: 59.8,
      fpsStabilityPercent: 98.5,
      verticalRecoilDegrees: 2.4,
      desyncMs: 12
    },

    banLog: {
      timestampUtc: "2026-12-15T10:30:00.000Z",
      reason: "Suspected recoil automation"
    },

    handcam: {
      startUtc: "2026-12-15T10:29:50.000Z",
      fps: 60,
      frameCount: 1800,
      eventFrame: 603
    }
  },

  {
    caseId: "CASE-002",

    telemetry: {
      averageFps: 57.2,
      fpsStabilityPercent: 91,
      verticalRecoilDegrees: 3.1,
      desyncMs: 35
    },

    banLog: {
      timestampUtc: "2026-12-16T09:00:05.000Z",
      reason: "Suspected rapid fire"
    },

    handcam: {
      startUtc: "2026-12-16T09:00:00.000Z",
      fps: 60,
      frameCount: 1200,
      eventFrame: 300
    }
  },

  {
    caseId: "CASE-003",

    telemetry: {
      averageFps: 44.6,
      fpsStabilityPercent: 72.5,
      verticalRecoilDegrees: 4.2,
      desyncMs: 180
    },

    banLog: {
      timestampUtc: "2026-12-17T14:00:25.000Z",
      reason: "Suspected abnormal movement"
    },

    handcam: {
      startUtc: "2026-12-17T14:00:00.000Z",
      fps: 60,
      frameCount: 1200,
      eventFrame: 900
    }
  }
] as const satisfies readonly EvidenceCase[];

export function findEvidenceCase(caseId: string) {
  return evidenceCases.find(
    item => item.caseId === caseId
  );
}
