import { approvePatch } from "./utils/approval.js";

const patchId = process.argv[2];

async function main() {
  if (!patchId) {
    throw new Error(
      "Usage: node src/approve.js <patchId>"
    );
  }

  await approvePatch(patchId);

  console.log("Patch approved successfully.");
  console.log("Approval expires in 5 minutes.");
}

main().catch((error) => {
  console.error("Approval failed:", error.message);

  process.exitCode = 1;
});
