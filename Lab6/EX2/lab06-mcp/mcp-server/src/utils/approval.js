import fs from "node:fs/promises";
import { createHash } from "node:crypto";

const approvalDirectory = new URL("../../approvals/", import.meta.url);
const approvalLifetimeMs = 5 * 60 * 1000;
const isPatchId = (value) => /^[a-f0-9]{64}$/.test(value);
const hash = (value) => createHash("sha256").update(value).digest("hex");

export function createPatchId(filePath, originalContent, oldText, newText) {
  return hash(JSON.stringify({ filePath, originalContent, oldText, newText }));
}

export async function approvePatch(patchId) {
  if (!isPatchId(patchId)) throw new Error("Invalid patch ID.");

  await fs.mkdir(approvalDirectory, { recursive: true, mode: 0o700 });

  const approvalPath = new URL(`${patchId}.approved`, approvalDirectory);
  await fs.writeFile(approvalPath, String(Date.now()), {
    encoding: "utf8",
    flag: "wx",
    mode: 0o600,
  });
}

export async function consumeApproval(patchId) {
  if (!isPatchId(patchId)) return false;

  const approvalPath = new URL(`${patchId}.approved`, approvalDirectory);
  try {
    const timestamp = Number(await fs.readFile(approvalPath, "utf8"));
    await fs.unlink(approvalPath);

    const age = Date.now() - timestamp;
    return Number.isFinite(timestamp) && age >= 0 && age <= approvalLifetimeMs;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

export async function withPatchLock(filePath, apply) {
  await fs.mkdir(approvalDirectory, { recursive: true, mode: 0o700 });

  const lockPath = new URL(`${hash(filePath)}.lock`, approvalDirectory);
  let lock;
  try {
    lock = await fs.open(lockPath, "wx", 0o600);
  } catch (error) {
    if (error.code === "EEXIST") throw new Error("Another patch is in progress for this file.");
    throw error;
  }

  try {
    return await apply();
  } finally {
    await lock.close();
    await fs.unlink(lockPath);
  }
}
