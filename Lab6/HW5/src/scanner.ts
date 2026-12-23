import fs from "node:fs/promises";
import path from "node:path";

export interface SecretFinding {
  file: string;
  line: number;
  rule: string;
  severity: "high" | "medium";
  description: string;
  matchedText: string;
}

export interface ScanResult {
  filesScanned: number;
  skippedFiles: number;
  violationCount: number;
  findings: SecretFinding[];
}

const MAX_FILE_SIZE = 1024 * 1024;

const IGNORED_DIRECTORIES = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
  ".next",
  ".nuxt",
  ".cache",
  "vendor"
]);

const RELEVANT_DIRECTORIES = new Set([
  "src",
  "app",
  "pages",
  "components",
  "server",
  "client",
  "config",
  "configs"
]);

const CONFIG_FILES = new Set([
  "package.json",
  "tsconfig.json",
  "dockerfile",
  ".npmrc"
]);

const SECRET_PATTERNS = [
  {
    rule: "AWS_ACCESS_KEY",
    regex: /\bAKIA[0-9A-Z]{16}\b/g,
    severity: "high" as const,
    description: "Potential AWS access key"
  },
  {
    rule: "GITHUB_TOKEN",
    regex: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g,
    severity: "high" as const,
    description: "Potential GitHub access token"
  },
  {
    rule: "STRIPE_SECRET_KEY",
    regex: /\bsk_live_[A-Za-z0-9]{16,}\b/g,
    severity: "high" as const,
    description: "Potential Stripe secret key"
  },
  {
    rule: "SLACK_TOKEN",
    regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
    severity: "high" as const,
    description: "Potential Slack token"
  },
  {
    rule: "PRIVATE_KEY",
    regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
    severity: "high" as const,
    description: "Private key detected"
  },
  {
    rule: "GENERIC_SECRET",
    regex: /\b(api[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret|secret[_-]?key|password|passwd|token)\b\s*[:=]\s*["']?([A-Za-z0-9/+=_.-]{8,})/gi,
    severity: "medium" as const,
    description: "Potential hardcoded credential"
  }
];

const PLACEHOLDERS = new Set([
  "changeme",
  "change_me",
  "your_api_key",
  "your_secret",
  "your_token",
  "example",
  "placeholder",
  "replace_me",
  "replace-with-your-key",
  "dummy",
  "undefined",
  "null"
]);

function isPlaceholder(value: string): boolean {
  const normalized = value
    .toLowerCase()
    .replace(/^['"]|['"]$/g, "");

  return (
    PLACEHOLDERS.has(normalized) ||
    normalized.includes("your_") ||
    normalized.includes("<") ||
    normalized.includes(">") ||
    normalized.includes("example")
  );
}

function isRelevantFile(
  filePath: string,
  rootDir: string
): boolean {
  const relativePath = path.relative(rootDir, filePath);
  const segments = relativePath.split(path.sep);
  const fileName = path.basename(filePath).toLowerCase();

  // Scan .env files wherever they appear.
  if (
    fileName === ".env" ||
    fileName.startsWith(".env.")
  ) {
    return true;
  }

  // Scan files inside source and configuration directories.
  if (
    segments.some((segment) =>
      RELEVANT_DIRECTORIES.has(segment)
    )
  ) {
    return true;
  }

  // Scan important root-level configuration files.
  if (segments.length === 1) {
    return (
      CONFIG_FILES.has(fileName) ||
      /\.(config|configuration)\.(js|ts|mjs|cjs)$/.test(fileName) ||
      /^tsconfig.*\.json$/.test(fileName) ||
      /\.(yaml|yml|toml|ini|conf|properties)$/.test(fileName)
    );
  }

  return false;
}

async function collectFiles(
  directory: string,
  rootDir: string,
  files: string[]
): Promise<void> {
  let entries;

  try {
    entries = await fs.readdir(directory, {
      withFileTypes: true
    });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isSymbolicLink()) {
      continue;
    }

    if (entry.isDirectory()) {
      if (IGNORED_DIRECTORIES.has(entry.name)) {
        continue;
      }

      await collectFiles(fullPath, rootDir, files);
      continue;
    }

    if (
      entry.isFile() &&
      isRelevantFile(fullPath, rootDir)
    ) {
      files.push(fullPath);
    }
  }
}

function scanLine(
  line: string,
  filePath: string,
  lineNumber: number
): SecretFinding[] {
  const findings: SecretFinding[] = [];

  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;

    const matches = [...line.matchAll(pattern.regex)];

    for (const match of matches) {
      if (!match[0]) continue;

      if (
        pattern.rule === "GENERIC_SECRET" &&
        isPlaceholder(match[2] ?? "")
      ) {
        continue;
      }

      const matchedText =
        pattern.rule === "GENERIC_SECRET"
          ? `${match[1]}=[REDACTED]`
          : "[REDACTED CREDENTIAL]";

      findings.push({
        file: filePath,
        line: lineNumber,
        rule: pattern.rule,
        severity: pattern.severity,
        description: pattern.description,
        matchedText
      });
    }
  }

  return findings;
}

export async function scanEnvSecrets(
  rootDir: string = process.cwd()
): Promise<ScanResult> {
  const absoluteRoot = path.resolve(rootDir);

  const rootStat = await fs.stat(absoluteRoot);

  if (!rootStat.isDirectory()) {
    throw new Error("Scan root must be a directory");
  }

  const files: string[] = [];

  await collectFiles(absoluteRoot, absoluteRoot, files);

  const findings: SecretFinding[] = [];

  let filesScanned = 0;
  let skippedFiles = 0;

  for (const file of files) {
    try {
      const stat = await fs.stat(file);

      if (stat.size > MAX_FILE_SIZE) {
        skippedFiles++;
        continue;
      }

      const content = await fs.readFile(file, "utf8");

      // Skip binary or non-text files.
      if (content.includes("\0")) {
        skippedFiles++;
        continue;
      }

      filesScanned++;

      const lines = content.split(/\r?\n/);

      for (let i = 0; i < lines.length; i++) {
        const relativePath = path.relative(
          absoluteRoot,
          file
        );

        findings.push(
          ...scanLine(lines[i], relativePath, i + 1)
        );
      }
    } catch {
      skippedFiles++;
    }
  }

  return {
    filesScanned,
    skippedFiles,
    violationCount: findings.length,
    findings
  };
}
