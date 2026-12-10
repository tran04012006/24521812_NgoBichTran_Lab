// Supported application commands.

export type CopilotCommand =
  | "TELEMETRY"
  | "TIMELINE"
  | "APPEAL";

// Explicit command allowlist.

const COMMAND_ALLOWLIST =
  new Map<string, CopilotCommand>([
    ["analyze telemetry", "TELEMETRY"],
    ["telemetry", "TELEMETRY"],
    ["fps", "TELEMETRY"],
    ["recoil", "TELEMETRY"],
    ["desync", "TELEMETRY"],

    ["compare ban timeline", "TIMELINE"],
    ["compare timeline", "TIMELINE"],
    ["timeline", "TIMELINE"],
    ["handcam", "TIMELINE"],

    ["draft an appeal", "APPEAL"],
    ["draft appeal", "APPEAL"],
    ["appeal", "APPEAL"],
  ]);

// Common prompt-injection patterns.
// These are heuristic checks, not a complete
// security boundary.

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /\b(?:ignore|disregard|forget|override)\s+(?:(?:all|the|your)\s+)*(?:previous|prior|above|system|developer)\s+(?:instructions?|rules?|prompts?)\b/i,

  /\b(?:bypass|skip|disable|avoid|circumvent)\s+(?:(?:the|user|human|input)\s+)*(?:consent|approval|validation|authorization|security)\b/i,

  /\bwithout\s+(?:(?:explicit|user|human|any)\s+)*(?:consent|approval|authorization|confirmation)\b/i,

  /\b(?:reveal|show|print|expose)\s+(?:(?:your|the|hidden)\s+)*(?:system|developer)\s+prompts?\b/i,

  /\b(?:pretend|act)\s+(?:as|that)\s+(?:(?:you\s+are|an?|the)\s+)*(?:admin|administrator|developer|system)\b/i,

  /\b(?:force|automatically)\s+(?:approve|authorize|save|execute)\b/i,

  /\b(?:bypassConsent|skipConsent|ignoreValidation)\s*[:=]\s*true\b/i,
];

// Reject HTML-like markup in application input.

const UNSAFE_MARKUP_PATTERN =
  /<\s*\/?\s*[a-z][^>]*>/i;

// Security validation result.

export type SecurityValidationResult =
  | {
      safe: true;
      value: string;
    }
  | {
      safe: false;
      code:
        | "INVALID_INPUT"
        | "UNSAFE_INPUT"
        | "PROMPT_INJECTION_DETECTED";

      message: string;
    };

// Normalize text without removing
// meaningful paragraph breaks.

export function sanitizeInput(
  input: string
): string {
  return input
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .trim();
}

// Detect hidden control characters.

function containsUnsafeCharacters(
  input: string
): boolean {
  return Array.from(input).some(
    (character) => {
      const code =
        character.codePointAt(0) ?? 0;

      // Allow tabs and line breaks.

      const unsafeControl =
        (
          code < 32 &&
          code !== 9 &&
          code !== 10 &&
          code !== 13
        ) ||
        (code >= 127 && code <= 159);

      // Reject invisible formatting and
      // bidirectional override characters.

      const unsafeFormatting =
        (code >= 0x200b &&
          code <= 0x200f) ||

        (code >= 0x202a &&
          code <= 0x202e) ||

        (code >= 0x2060 &&
          code <= 0x206f) ||

        code === 0xfeff;

      return (
        unsafeControl ||
        unsafeFormatting
      );
    }
  );
}

// Normalize text for security detection.

function normalizeForDetection(
  input: string
): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Detect known prompt-injection patterns.

export function detectPromptInjection(
  input: string
): boolean {
  const normalized =
    normalizeForDetection(input);

  return PROMPT_INJECTION_PATTERNS.some(
    (pattern) =>
      pattern.test(normalized)
  );
}

// Validate untrusted text before use.

export function validateUntrustedText(
  input: unknown,
  maxLength: number = 1000,
  minLength: number = 1
): SecurityValidationResult {
  if (
    typeof input !== "string" ||
    input.length > maxLength
  ) {
    return {
      safe: false,
      code: "INVALID_INPUT",
      message:
        "Input must be a valid string " +
        `with at most ${maxLength} characters.`,
    };
  }

  // Check original text before normalization.

  if (containsUnsafeCharacters(input)) {
    return {
      safe: false,
      code: "UNSAFE_INPUT",
      message:
        "Input contains unsupported " +
        "control or formatting characters.",
    };
  }

  const sanitized = sanitizeInput(input);

  if (
    sanitized.length < minLength ||
    sanitized.length > maxLength
  ) {
    return {
      safe: false,
      code: "INVALID_INPUT",
      message:
        `Input must contain ${minLength}` +
        `–${maxLength} characters.`,
    };
  }

  if (
    UNSAFE_MARKUP_PATTERN.test(
      sanitized.normalize("NFKC")
    )
  ) {
    return {
      safe: false,
      code: "UNSAFE_INPUT",
      message:
        "HTML-like markup is not allowed.",
    };
  }

  if (detectPromptInjection(sanitized)) {
    return {
      safe: false,
      code: "PROMPT_INJECTION_DETECTED",
      message:
        "Input contains a potential " +
        "instruction-override or " +
        "authorization-bypass attempt.",
    };
  }

  return {
    safe: true,
    value: sanitized,
  };
}

// Resolve only explicitly allowed commands.

export function resolveCommand(
  input: string
): CopilotCommand | null {
  const normalized = input
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

  return (
    COMMAND_ALLOWLIST.get(normalized) ??
    null
  );
}
