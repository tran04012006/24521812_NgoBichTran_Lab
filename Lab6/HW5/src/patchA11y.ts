import fs from "node:fs/promises";
import path from "node:path";

export interface PatchRequest {
  filePath: string;
  search: string;
  replacement: string;
  action: "propose" | "apply";
  approval?: string;
}

export interface PatchResult {
  status: "proposed" | "applied";
  filePath: string;
  message: string;
  preview: {
    original: string;
    replacement: string;
  };
}

const APPROVAL_PHRASE = "I APPROVE THIS PATCH";

const ALLOWED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".css",
  ".html"
]);

const BLOCKED_DIRECTORIES = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage"
]);

const MAX_FILE_SIZE = 1024 * 1024;

function validateRelativePath(filePath: string): void {
  if (
    !filePath ||
    path.isAbsolute(filePath) ||
    filePath.includes("\0")
  ) {
    throw new Error("Invalid relative file path.");
  }

  const normalized = path.normalize(filePath);

  if (
    normalized === ".." ||
    normalized.startsWith(`..${path.sep}`)
  ) {
    throw new Error("Path traversal is not allowed.");
  }

  const segments = normalized.split(path.sep);

  if (
    segments.some((segment) =>
      BLOCKED_DIRECTORIES.has(segment)
    )
  ) {
    throw new Error("Target directory is not allowed.");
  }

  const extension = path.extname(normalized).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error("Unsupported source file extension.");
  }
}

async function resolveSafeFile(filePath: string): Promise<{
  absolutePath: string;
  relativePath: string;
}> {
  validateRelativePath(filePath);

  const root = await fs.realpath(process.cwd());

  const absolutePath = path.resolve(root, filePath);

  const relativePath = path.relative(root, absolutePath);

  if (
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Target file is outside project root.");
  }

  const stat = await fs.lstat(absolutePath);

  if (stat.isSymbolicLink() || !stat.isFile()) {
    throw new Error("Target must be a regular file.");
  }

  const realTarget = await fs.realpath(absolutePath);

  if (!realTarget.startsWith(root + path.sep)) {
    throw new Error("Target resolves outside project root.");
  }

  if (stat.size > MAX_FILE_SIZE) {
    throw new Error("Target file exceeds the size limit.");
  }

  return {
    absolutePath,
    relativePath
  };
}

export async function proposeA11yPatch(
  request: PatchRequest
): Promise<PatchResult> {
  const {
    filePath,
    search,
    replacement,
    action,
    approval
  } = request;

  if (!search.trim()) {
    throw new Error("Search content cannot be empty.");
  }

  if (search.length > 10000 || replacement.length > 10000) {
    throw new Error("Patch content exceeds the size limit.");
  }

  const target = await resolveSafeFile(filePath);

  const originalContent = await fs.readFile(
    target.absolutePath,
    "utf8"
  );

  if (originalContent.includes("\0")) {
    throw new Error("Binary files cannot be patched.");
  }

  const occurrences = originalContent
    .split(search).length - 1;

  if (occurrences !== 1) {
    throw new Error(
      `Expected exactly one matching occurrence, found ${occurrences}.`
    );
  }

  // Use a function so "$" patterns in the replacement stay literal.
  const updatedContent = originalContent.replace(
    search,
    () => replacement
  );

  const preview = {
    original: search,
    replacement
  };

  // First stage: proposal only.
  // No source files are modified.
  if (action === "propose") {
    return {
      status: "proposed",
      filePath: target.relativePath,
      message:
        "Patch proposal generated. No files were modified. Explicit approval is required to apply it.",
      preview
    };
  }

  // Second stage: require explicit approval.
  if (approval !== APPROVAL_PHRASE) {
    throw new Error(
      `Patch blocked. Explicit approval is required: "${APPROVAL_PHRASE}".`
    );
  }

  // Recheck target immediately before writing.
  const currentTarget = await resolveSafeFile(filePath);

  if (
    currentTarget.absolutePath !== target.absolutePath
  ) {
    throw new Error("Target file changed during validation.");
  }

  const currentContent = await fs.readFile(
    currentTarget.absolutePath,
    "utf8"
  );

  // Prevent applying a stale patch.
  if (currentContent !== originalContent) {
    throw new Error(
      "Target file changed after proposal. Generate a new proposal."
    );
  }

  // Apply the approved modification.
  await fs.writeFile(
    currentTarget.absolutePath,
    updatedContent,
    "utf8"
  );

  return {
    status: "applied",
    filePath: target.relativePath,
    message: "Approved accessibility patch applied successfully.",
    preview
  };
}
