import { queryEvidenceTelemetryTool } from "../tools/queryEvidenceTelemetry";
import { compareBanTimelineTool } from "../tools/compareBanTimeline";
import { draftCommunityAppealTool } from "../tools/draftCommunityAppeal";
import type { WebMCPTool } from "./types";

const tools = [
  queryEvidenceTelemetryTool,
  compareBanTimelineTool,
  {
    ...draftCommunityAppealTool,
    annotations: {
      ...draftCommunityAppealTool.annotations,
      consequentialHint: true,
      untrustedContentHint: true,
    },
  },
];

export const webMCPTools: WebMCPTool[] = tools.map((tool) => ({
  ...tool,
  execute: async (input, context) => {
    if (tool.name !== draftCommunityAppealTool.name) {
      context?.signal?.throwIfAborted();
    }
    return JSON.stringify(await tool.execute(input, context));
  },
}));
