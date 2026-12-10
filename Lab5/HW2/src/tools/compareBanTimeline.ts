import {
  serverLogs,
  handcam,
} from "../data";

import {
  CompareBanTimelineInputSchema,
  compareBanTimelineInputSchema,
} from "../schemas/toolSchemas";

import {
  calculateTimelineComparison,
} from "../utils/evidenceAnalysis";

// Output types

export type TimelineComparison = ReturnType<
  typeof calculateTimelineComparison
>;

export type CompareBanTimelineResult =
  | {
      success: true;
      data: {
        evidenceId: string;
        isSimulated: boolean;
        handcamFps: number;
        totalFrames: number;
        eventCount: number;
        matchedEventCount: number;
        banDifferenceMs: number | null;
        events: TimelineComparison;
      };
    }
  | {
      success: false;
      error: {
        code:
          | "INVALID_INPUT"
          | "EVIDENCE_NOT_FOUND";
        message: string;
      };
    };

// Read-only tool execution

export function compareBanTimeline(
  input: unknown
): CompareBanTimelineResult {
  // Step 1: Validate untrusted input.

  const validation =
    CompareBanTimelineInputSchema.safeParse(
      input
    );

  if (!validation.success) {
    return {
      success: false,
      error: {
        code: "INVALID_INPUT",
        message: validation.error.issues
          .map((issue) => {
            const path =
              issue.path.join(".") || "input";

            return `${path}: ${issue.message}`;
          })
          .join("; "),
      },
    };
  }

  // Step 2: Extract validated evidence ID.

  const { evidenceId } = validation.data;

  // Step 3: Verify evidence exists.

  if (
    evidenceId !== serverLogs.evidenceId ||
    evidenceId !== handcam.evidenceId
  ) {
    return {
      success: false,
      error: {
        code: "EVIDENCE_NOT_FOUND",
        message:
          `Evidence ${evidenceId} was not found.`,
      },
    };
  }

  // Step 4: Compare server and handcam events.

  const events =
    calculateTimelineComparison();

  // Step 5: Count matched events.

  const matchedEventCount = events.filter(
    (event) => event.differenceMs !== null
  ).length;

  // Step 6: Find the ban event.

  const banEvent = events.find(
    (event) =>
      event.eventType === "BAN_ISSUED"
  );

  // Step 7: Return structured read-only data.

  return {
    success: true,
    data: {
      evidenceId,

      isSimulated:
        serverLogs.isSimulated ||
        handcam.isSimulated,

      handcamFps: handcam.fps,

      totalFrames: handcam.totalFrames,

      eventCount: events.length,

      matchedEventCount,

      banDifferenceMs:
        banEvent?.differenceMs ?? null,

      events,
    },
  };
}

// Tool definition for future WebMCP registration.

export const compareBanTimelineTool = {
  name: "compareBanTimeline",

  description:
    "Compare official server ban timestamps " +
    "against 60 FPS handcam POV evidence. " +
    "Return corresponding events, frame numbers " +
    "and timestamp differences in milliseconds. " +
    "This tool is read-only.",

  inputSchema: compareBanTimelineInputSchema,

  annotations: {
    readOnlyHint: true,
  },

  execute: compareBanTimeline,
};
