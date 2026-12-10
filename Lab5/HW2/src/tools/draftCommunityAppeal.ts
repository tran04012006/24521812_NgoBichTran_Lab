import { banCase } from "../data";

import {
  DraftCommunityAppealInputSchema,
  draftCommunityAppealInputSchema,
} from "../schemas/toolSchemas";

import {
  saveAppeal,
} from "../store/appealStore";

import type { Appeal, DraftCommunityAppealInput } from "../types";

// Output type

export type DraftCommunityAppealResult =
  | {
      success: true;
      data: {
        appeal: Appeal;
        message: string;
      };
    }
  | {
      success: false;
      error: {
        code:
          | "INVALID_INPUT"
          | "CASE_NOT_FOUND"
          | "CONSENT_DENIED"
          | "CONSENT_FAILED"
          | "STORAGE_ERROR";

        message: string;
      };
    };

// Temporary consent mechanism.
// Native WebMCP consent will be integrated
// in Task 10.

function requestUserConsent(
  appeal: DraftCommunityAppealInput
): boolean {
  return window.confirm(
    [
      "USER APPROVAL REQUIRED",
      "",
      "Do you approve saving this appeal draft?",
      "",
      `Case ID: ${appeal.caseId}`,
      "",
      `Title: ${appeal.title}`,
      "",
      "Content:",
      appeal.content,
      "",
      "Approval saves the draft in this browser.",
    ].join("\n")
  );
}

// Protected write operation

export function draftCommunityAppeal(
  input: unknown
): DraftCommunityAppealResult {
  // Step 1: Validate untrusted input.

  const validation =
    DraftCommunityAppealInputSchema.safeParse(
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

  const { caseId } = validation.data;

  // Step 2: Verify the ban case exists.

  if (caseId !== banCase.caseId) {
    return {
      success: false,
      error: {
        code: "CASE_NOT_FOUND",

        message:
          `Ban case ${caseId} was not found.`,
      },
    };
  }

  // Step 3: Request explicit user consent.

  let approved: boolean;

  try {
    approved = requestUserConsent(validation.data);
  } catch {
    return {
      success: false,
      error: {
        code: "CONSENT_FAILED",
        message:
          "Unable to request user approval.",
      },
    };
  }

  // Step 4: Require explicit approval.

  if (approved !== true) {
    return {
      success: false,
      error: {
        code: "CONSENT_DENIED",
        message:
          "The user declined to save the draft.",
      },
    };
  }

  // Step 5: Create and save the approved draft.

  try {
    const savedAppeal = saveAppeal({
      ...validation.data,
      appealId: `APPEAL-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
      status: "DRAFT",
    });

    return {
      success: true,
      data: {
        appeal: savedAppeal,
        message:
          "Community appeal draft saved " +
          "successfully.",
      },
    };
  } catch {
    return {
      success: false,
      error: {
        code: "STORAGE_ERROR",
        message:
          "Unable to save the appeal draft.",
      },
    };
  }
}

// Tool definition for future WebMCP registration.

export const draftCommunityAppealTool = {
  name: "draftCommunityAppeal",

  description:
    "Create a community appeal draft for a " +
    "specified ban case. Strict input validation " +
    "and explicit human approval are required " +
    "before saving the draft in this browser.",

  inputSchema: draftCommunityAppealInputSchema,

  annotations: {
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
  },

  execute: draftCommunityAppeal,
};
