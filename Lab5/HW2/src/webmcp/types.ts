export interface WebMCPExecutionContext {
  signal?: AbortSignal;

  requestUserInteraction?: (
    callback: () => Promise<unknown>
  ) => Promise<unknown>;
}

export interface WebMCPToolAnnotations {
  readOnlyHint?: boolean;
  consequentialHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
  untrustedContentHint?: boolean;
}

export interface WebMCPTool {
  name: string;

  description: string;

  inputSchema: object;

  annotations?: WebMCPToolAnnotations;

  execute: (
    input: unknown,
    context?: WebMCPExecutionContext
  ) => unknown | Promise<unknown>;
}

export interface WebMCPContext {
  registerTool(
    tool: WebMCPTool,
    options?: {
      signal?: AbortSignal;
    }
  ): void | Promise<void>;

  unregisterTool?(
    name: string
  ): void | Promise<void>;

  waitForToolsUntil?(
    promise: Promise<unknown>
  ): void;
}

export type WebMCPStatus =
  | "checking"
  | "unsupported"
  | "registering"
  | "registered"
  | "error";

type WebMCPDocument = Document & {
  modelContext?: WebMCPContext;
};

type WebMCPNavigator = Navigator & {
  modelContext?: WebMCPContext;
};

// Detect modern and legacy WebMCP APIs.

export function getWebMCPContext():
  WebMCPContext | null {
  const modernContext =
    (document as WebMCPDocument).modelContext;

  if (typeof modernContext?.registerTool === "function") {
    return modernContext;
  }

  const legacyContext =
    (navigator as WebMCPNavigator).modelContext;

  return typeof legacyContext?.registerTool === "function"
    ? legacyContext
    : null;
}
