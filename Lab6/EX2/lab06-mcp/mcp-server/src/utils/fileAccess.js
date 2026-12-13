import fs from "node:fs/promises";
import path from "node:path";

import { env } from "../config/env.js";

const allowedExtensions = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".css",
  ".html",
]);

const ignoredDirectories = new Set([
  "node_modules",
  "dist",
  "build",
  "coverage",
]);

function isAllowedSegment(segment) {
  return (
    segment !== "" &&
    !segment.startsWith(".") &&
    !/[. ]$/.test(segment) &&
    !/[\x00-\x1f<>:"|?*]/.test(segment) &&
    !ignoredDirectories.has(segment.toLowerCase())
  );
}

function isAllowedFile(fileName) {
  return allowedExtensions.has(path.extname(fileName).toLowerCase());
}

async function getProjectRoot() {
  const stats = await fs.lstat(env.projectRoot);
  if (!stats.isDirectory() || stats.isSymbolicLink()) {
    throw new Error("Project root must be a directory without symbolic links.");
  }

  return fs.realpath(env.projectRoot);
}

export async function getProjectFiles() {
  const root = await getProjectRoot();
  const files = [];

  async function scanDirectory(directory) {
    const entries = await fs.readdir(directory, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      if (
        !isAllowedSegment(entry.name) ||
        entry.isSymbolicLink()
      ) {
        continue;
      }

      const fullPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await scanDirectory(fullPath);

        continue;
      }

      if (entry.isFile() && isAllowedFile(entry.name)) {
        const relativePath = path
          .relative(root, fullPath)
          .split(path.sep)
          .join("/");

        files.push(relativePath);
      }
    }
  }

  await scanDirectory(root);

  return files.sort();
}

export async function resolveSafePath(filePath) {
  if (
    typeof filePath !== "string" ||
    filePath.trim() === ""
  ) {
    throw new Error("A file path is required.");
  }

  if (
    path.isAbsolute(filePath) ||
    path.win32.isAbsolute(filePath) ||
    filePath.includes("\0") ||
    filePath.includes(":")
  ) {
    throw new Error("Absolute or invalid paths are forbidden.");
  }

  const normalizedPath = filePath.replaceAll("\\", "/");

  const segments = normalizedPath.split("/");

  if (!segments.every(isAllowedSegment)) {
    throw new Error("Access to this path is forbidden.");
  }

  if (!isAllowedFile(normalizedPath)) {
    throw new Error("Unsupported file extension.");
  }

  const root = await getProjectRoot();

  let currentPath = root;

  for (const segment of segments) {
    currentPath = path.join(currentPath, segment);

    const stats = await fs.lstat(currentPath);

    if (stats.isSymbolicLink()) {
      throw new Error("Symbolic links are forbidden.");
    }
  }

  const realPath = await fs.realpath(currentPath);

  const relativePath = path.relative(root, realPath);

  if (
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Access outside project root is forbidden.");
  }

  const stats = await fs.stat(realPath);

  if (!stats.isFile()) {
    throw new Error("The requested path is not a file.");
  }

  return realPath;
}
