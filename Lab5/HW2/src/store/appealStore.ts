import { z } from "zod";

import { AppealSchema } from
  "../schemas/evidenceSchemas";

import type { Appeal } from "../types";

const STORAGE_KEY = "webmcp-community-appeals";

const AppealListSchema = z.array(AppealSchema);

// Retrieve saved appeal drafts.

export function getAppeals(): Appeal[] {
  const rawData =
    localStorage.getItem(STORAGE_KEY);

  if (rawData === null) {
    return [];
  }

  const parsedData: unknown =
    JSON.parse(rawData);

  return AppealListSchema.parse(parsedData);
}

// Save a validated appeal draft.
// Only call this function after user approval.

export function saveAppeal(
  appeal: Appeal
): Appeal {
  const validatedAppeal =
    AppealSchema.parse(appeal);

  const appeals = getAppeals();

  const updatedAppeals = [
    ...appeals,
    validatedAppeal,
  ];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedAppeals)
  );

  return validatedAppeal;
}
