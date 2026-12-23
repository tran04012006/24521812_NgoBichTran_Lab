export type CaseId = `CASE-${string}`;

export interface Telemetry {
  averageFps: number;
  fpsStabilityPercent: number;
  verticalRecoilDegrees: number;
  desyncMs: number;
}

export interface BanLog {
  timestampUtc: string;
  reason: string;
}

export interface Handcam {
  startUtc: string;
  fps: 60;
  frameCount: number;
  eventFrame: number;
}

export interface EvidenceCase {
  caseId: CaseId;
  telemetry: Telemetry;
  banLog: BanLog;
  handcam: Handcam;
}

export interface AppealInput {
  caseId: CaseId;
  title: string;
  reason: string;
}

export interface AppealDraft extends AppealInput {
  draftId: string;
  createdAtUtc: string;
  status: "draft";
}
