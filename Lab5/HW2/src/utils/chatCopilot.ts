import { banCase } from "../data";

import { resolveCommand, validateUntrustedText } from "../security/inputSecurity";
import { compareBanTimeline } from "../tools/compareBanTimeline";
import { draftCommunityAppeal } from "../tools/draftCommunityAppeal";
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
  "3. Draft a community appeal.\n\n" +
  "Saving an appeal requires your approval.\n\n" +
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

async function generateAppealResponse(signal?: AbortSignal): Promise<string> {
  // Retrieve evidence through the read-only tools.

  const telemetryResult =
    queryEvidenceTelemetry({
      evidenceId: banCase.evidenceId,
    });

  const timelineResult =
    compareBanTimeline({
      evidenceId: banCase.evidenceId,
    });

  if (
    !telemetryResult.success ||
    !timelineResult.success
  ) {
    return (
      "Unable to prepare the appeal because " +
      "the evidence could not be retrieved."
    );
  }

  const metrics = telemetryResult.data;

  const timeline = timelineResult.data;

  const title = "Request for Ban Review";

  const content = [
    "Dear Community Moderators,",
    "",
    `I would like to request a review of ban ${banCase.ban.banId}, issued for ${banCase.ban.reason.toLowerCase()}.`,
    "",
    `Player: ${banCase.player.username}`,
    `Evidence ID: ${banCase.evidenceId}`,
    "",
    "The simulated evidence contains the following measurements:",
    "",
    `- Average FPS: ${metrics.averageFps.toFixed(1)}`,
    `- FPS standard deviation: ${metrics.fpsStandardDeviation.toFixed(2)}`,
    `- Average vertical recoil: ${metrics.averageVerticalRecoil.toFixed(2)}°`,
    `- Average desync: ${metrics.averageDesyncMs.toFixed(1)} ms`,
    `- Ban timestamp difference: ${
      timeline.banDifferenceMs === null
        ? "N/A"
        : `${timeline.banDifferenceMs} ms`
    }`,
    "",
    "I respectfully request a manual review of the server logs and handcam evidence.",
    "",
    "Thank you for your consideration.",
  ].join("\n");

  // Execute the protected write tool.

  const result = await draftCommunityAppeal(
    { caseId: banCase.caseId, title, content },
    { signal }
  );

  if (!result.success) {
    return [
      "COMMUNITY APPEAL DRAFT REQUEST FAILED",
      "",
      "Tool: draftCommunityAppeal",
      `Error: ${result.error.code}`,
      result.error.message,
    ].join("\n");
  }

  const appeal = result.data.appeal;

  return [
    "COMMUNITY APPEAL SAVED",
    "",
    "Tool: draftCommunityAppeal",
    `Appeal ID: ${appeal.appealId}`,
    `Case ID: ${appeal.caseId}`,
    `Status: ${appeal.status}`,
    "",
    `Title: ${appeal.title}`,
    "",
    appeal.content,
    "",
    "User approval: Granted",
    "Storage: LocalStorage",
  ].join("\n");
}

export async function generateCopilotResponse(
  input: string,
  signal?: AbortSignal
): Promise<string> {
  if (signal?.aborted) {
    return "The operation was cancelled.";
  }

  const security = validateUntrustedText(input);
  if (!security.safe) {
    return [
      "SECURITY REQUEST BLOCKED",
      "",
      `Error: ${security.code}`,
      security.message,
      "",
      "Choose a supported command to continue.",
    ].join("\n");
  }

  switch (resolveCommand(security.value)) {
    case "TELEMETRY":
      return generateTelemetryResponse();

    case "TIMELINE":
      return generateTimelineResponse();

    case "APPEAL":
      return generateAppealResponse(signal);

    default:
      return [
        "Unsupported command.",
        "",
        "Please try one of the following:",
        "",
        "- Analyze telemetry",
        "- Compare ban timeline",
        "- Draft an appeal",
      ].join("\n");
  }
}
