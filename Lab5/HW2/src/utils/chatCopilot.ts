import { banCase } from "../data";

import {
  calculateTelemetryMetrics,
  calculateTimelineComparison,
} from "./evidenceAnalysis";

import { compareBanTimeline } from "../tools/compareBanTimeline";
import { queryEvidenceTelemetry } from "../tools/queryEvidenceTelemetry";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export const suggestedCommands = [
  "Analyze telemetry",
  "Compare ban timeline",
  "Draft an appeal",
];

export const welcomeMessage =
  "Hello! I am your Evidence Chat Copilot.\n\n" +
  "I can help you with:\n" +
  "1. Analyze evidence telemetry.\n" +
  "2. Compare server and handcam timelines.\n" +
  "3. Preview a community appeal.\n\n" +
  "Choose a suggested command to get started.";

function generateTelemetryResponse(): string {
  const result = queryEvidenceTelemetry({
    evidenceId: banCase.evidenceId,
  });

  if (!result.success) {
    return [
      "TELEMETRY QUERY FAILED",
      "",
      `Error: ${result.error.code}`,
      result.error.message,
    ].join("\n");
  }

  const metrics = result.data;

  return [
    "EVIDENCE TELEMETRY ANALYSIS",
    "",
    "Tool: queryEvidenceTelemetry",
    `Evidence ID: ${metrics.evidenceId}`,
    `Samples: ${metrics.sampleCount}`,
    "",
    "FPS Stability",
    `- Average FPS: ${metrics.averageFps.toFixed(1)}`,
    `- Minimum FPS: ${metrics.minFps}`,
    `- Maximum FPS: ${metrics.maxFps}`,
    `- Standard deviation: ${metrics.fpsStandardDeviation.toFixed(2)}`,
    "",
    "Vertical Weapon Recoil",
    `- Average: ${metrics.averageVerticalRecoil.toFixed(2)}°`,
    `- Maximum: ${metrics.maxVerticalRecoil.toFixed(2)}°`,
    "",
    "Network Desync",
    `- Average: ${metrics.averageDesyncMs.toFixed(1)} ms`,
    `- Maximum: ${metrics.maxDesyncMs} ms`,
    "",
    `Data source: ${metrics.isSimulated ? "Simulated evidence" : "Recorded evidence"}`,
    "Operation: Read-only",
  ].join("\n");
}

function generateTimelineResponse(): string {
  const result = compareBanTimeline({
    evidenceId: banCase.evidenceId,
  });

  if (!result.success) {
    return [
      "TIMELINE COMPARISON FAILED",
      "",
      `Error: ${result.error.code}`,
      result.error.message,
    ].join("\n");
  }

  const data = result.data;

  const lines = [
    "BAN TIMELINE COMPARISON",
    "",
    "Tool: compareBanTimeline",
    `Evidence ID: ${data.evidenceId}`,
    `Handcam FPS: ${data.handcamFps}`,
    `Total frames: ${data.totalFrames}`,
    `Matched events: ${data.matchedEventCount}/${data.eventCount}`,
    "",
  ];

  for (const event of data.events) {
    const eventName =
      event.eventType.replaceAll("_", " ");

    const serverTime =
      event.serverTimestamp.slice(11, 23);

    const handcamTime =
      event.handcamTimestamp
        ? `${event.handcamTimestamp.slice(11, 23)} UTC`
        : "N/A";

    const difference =
      event.differenceMs === null
        ? "N/A"
        : `${
            event.differenceMs > 0 ? "+" : ""
          }${event.differenceMs} ms`;

    lines.push(
      eventName,
      `- Server: ${serverTime} UTC`,
      `- Handcam: ${handcamTime}`,
      `- Frame: ${event.frameNumber ?? "N/A"}`,
      `- Difference: ${difference}`,
      ""
    );
  }

  const banDifference =
    data.banDifferenceMs === null
      ? "N/A"
      : `${
          data.banDifferenceMs > 0 ? "+" : ""
        }${data.banDifferenceMs} ms`;

  lines.push(
    "SUMMARY",
    `Ban timestamp difference: ${banDifference}`,
    "",
    `Data source: ${
      data.isSimulated
        ? "Simulated evidence"
        : "Recorded evidence"
    }`,
    "Operation: Read-only"
  );

  return lines.join("\n");
}

function generateAppealResponse(): string {
  const metrics = calculateTelemetryMetrics();

  const timeline = calculateTimelineComparison();

  const banEvent = timeline.find(
    (event) => event.eventType === "BAN_ISSUED"
  );

  const difference =
    banEvent?.differenceMs ?? null;

  return [
    "COMMUNITY APPEAL — PREVIEW",
    "",
    `Case ID: ${banCase.caseId}`,
    `Player: ${banCase.player.username}`,
    `Ban ID: ${banCase.ban.banId}`,
    "",
    "Title: Request for Ban Review",
    "",
    "Dear Community Moderators,",
    "",
    `I would like to request a review of ban ${banCase.ban.banId}, issued for ${banCase.ban.reason.toLowerCase()}.`,
    "",
    "The simulated evidence contains the following measurements:",
    "",
    `- Average FPS: ${metrics.averageFps.toFixed(1)}`,
    `- Average vertical recoil: ${metrics.averageVerticalRecoil.toFixed(2)}°`,
    `- Average desync: ${metrics.averageDesyncMs.toFixed(1)} ms`,
    `- Ban timestamp difference: ${
      difference === null
        ? "N/A"
        : `${difference} ms`
    }`,
    "",
    "I respectfully request a manual review of the server logs and handcam evidence.",
    "",
    "Thank you for your consideration.",
    "",
    "Simulated draft preview. Saving requires user approval.",
  ].join("\n");
}

export function generateCopilotResponse(
  input: string
): string {
  const message = input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  switch (message) {
    case "analyze telemetry":
    case "telemetry":
    case "fps":
    case "recoil":
    case "desync":
      return generateTelemetryResponse();

    case "compare ban timeline":
    case "compare timeline":
    case "timeline":
    case "handcam":
      return generateTimelineResponse();

    case "draft an appeal":
    case "draft appeal":
    case "appeal":
      return generateAppealResponse();

    default:
      return [
        "I do not recognize that command.",
        "",
        "Please try one of the following:",
        "",
        "- Analyze telemetry",
        "- Compare ban timeline",
        "- Draft an appeal",
      ].join("\n");
  }
}
