import { createRoot } from "react-dom/client";

import { flushSync } from "react-dom";

import {
  appealInput,
  type AppealInput
} from "../validation/schemas";

import {
  validateInput
} from "../validation/validate";

import {
  findEvidenceCase
} from "../data/evidence";

import type {
  ToolClient
} from "../webmcp";

import "./consent.css";

// ========================================
// 1. Consent failure types
// ========================================

type Failure =
  | "NOT_FOUND"
  | "CONSENT_BUSY"
  | "CONSENT_UNAVAILABLE"
  | "CANCELLED"
  | "ABORTED"
  | "TIMEOUT"
  | "CONSENT_FAILED";

// ========================================
// 2. Structured rejection helper
// ========================================

function deny(code: Failure) {
  return {
    ok: false,

    error: {
      code,

      message: "No approval granted."
    }
  } as const;
}

// ========================================
// 3. Concurrent request protection
// ========================================

let busy = false;

// ========================================
// 4. React appeal preview
// ========================================

function Preview({
  appeal,
  decide
}: {
  appeal: Readonly<AppealInput>;

  decide: (approved: boolean) => void;
}) {
  return (
    <>
      <h2 id="consent-title">
        Review appeal draft
      </h2>

      <p>
        Approve saving this draft locally for{" "}

        <strong>
          {appeal.caseId}
        </strong>.

        Nothing will be submitted to the server.
      </p>

      <dl>
        <dt>Title</dt>

        <dd>
          {appeal.title}
        </dd>

        <dt>Reason</dt>

        <dd>
          {appeal.reason}
        </dd>
      </dl>

      <div>
        {/* Explicit cancellation */}

        <button
          type="button"
          onClick={() => decide(false)}
        >
          Cancel
        </button>

        {/* Explicit approval */}

        <button
          type="button"
          onClick={(event) => {
            if (event.isTrusted) {
              decide(true);
            }
          }}
        >
          Approve draft
        </button>
      </div>
    </>
  );
}

// ========================================
// 5. Request appeal consent
// ========================================

export async function requestAppealConsent(
  raw: unknown,

  client?: ToolClient
) {
  // ======================================
  // 5.1. Validate appeal input
  // ======================================

  const parsed = validateInput(
    appealInput,

    raw
  );

  if (!parsed.ok) {
    return parsed;
  }

  // Preserve the validated appeal content.

  const appeal = Object.freeze(
    parsed.data
  );

  // ======================================
  // 5.2. Verify evidence case
  // ======================================

  if (!findEvidenceCase(appeal.caseId)) {
    return deny("NOT_FOUND");
  }

  // ======================================
  // 5.3. Prevent concurrent interactions
  // ======================================

  if (busy) {
    return deny("CONSENT_BUSY");
  }

  // ======================================
  // 5.4. Handle aborted requests
  // ======================================

  if (client?.signal?.aborted) {
    return deny("ABORTED");
  }

  // ======================================
  // 5.5. Require interaction capability
  // ======================================

  if (
    typeof client?.requestUserInteraction
      !== "function" ||

    typeof document === "undefined"
  ) {
    return deny("CONSENT_UNAVAILABLE");
  }

  // ======================================
  // 5.6. Create native confirmation dialog
  // ======================================

  const dialog = document.createElement(
    "dialog"
  );

  if (
    typeof dialog.showModal !== "function"
  ) {
    return deny("CONSENT_UNAVAILABLE");
  }

  dialog.className = "appeal-consent";

  dialog.setAttribute(
    "aria-labelledby",

    "consent-title"
  );

  // Create temporary React root.

  const root = createRoot(dialog);

  const { signal } = client;

  // ======================================
  // 5.7. Interaction state
  // ======================================

  let active = true;

  let opened = false;

  let choice: boolean | undefined;

  // ======================================
  // 5.8. User decision promise
  // ======================================

  let resolveChoice!: (
    value: boolean
  ) => void;

  const decision = new Promise<boolean>(
    (resolve) => {
      resolveChoice = resolve;
    }
  );

  // ======================================
  // 5.9. Cancellation promise
  // ======================================

  let stop!: (
    reason: Failure
  ) => void;

  const stopped = new Promise<Failure>(
    (resolve) => {
      stop = resolve;
    }
  );

  // ======================================
  // 5.10. Handle user decision
  // ======================================

  function decide(value: boolean) {
    // Prevent repeated decisions.

    if (
      !active ||
      choice !== undefined
    ) {
      return;
    }

    choice = value;

    resolveChoice(value);

    // Reject cancelled interaction.

    if (!value) {
      stop("CANCELLED");
    }

    dialog.close();
  }

  // ======================================
  // 5.11. Abort handler
  // ======================================

  const abort = () => {
    stop("ABORTED");
  };

  // ======================================
  // 5.12. Consent timeout
  // ======================================

  const timer = window.setTimeout(
    () => stop("TIMEOUT"),

    120_000
  );

  // ======================================
  // 5.13. Event listeners
  // ======================================

  signal?.addEventListener(
    "abort",

    abort
  );

  window.addEventListener(
    "pagehide",

    abort
  );

  // Escape-key cancellation.

  dialog.oncancel = () => {
    decide(false);
  };

  // Unexpected dialog closure.

  dialog.onclose = () => {
    decide(false);
  };

  // Lock consent requests.

  busy = true;

  try {
    // ====================================
    // 5.14. Request user interaction
    // ====================================

    const interaction =
      client.requestUserInteraction(
        async () => {
          // Prevent repeated or expired
          // interaction callbacks.

          if (
            !active ||
            opened ||
            signal?.aborted
          ) {
            return false;
          }

          opened = true;

          // Attach dialog to the document.

          document.body.append(dialog);

          // Render the React preview before
          // opening the native modal.

          flushSync(() => {
            root.render(
              <Preview
                appeal={appeal}
                decide={decide}
              />
            );
          });

          // Open modal dialog.

          dialog.showModal();

          // Wait for explicit user decision.

          return decision;
        }
      );

    // ====================================
    // 5.15. Wait for interaction result
    // ====================================

    const result = await Promise.race([
      Promise.resolve(interaction).then(
        (value) => value === true
      ),

      stopped
    ]);

    // ====================================
    // 5.16. Verify final consent
    // ====================================

    if (signal?.aborted) {
      return deny("ABORTED");
    }

    // Handle cancellation, abort or timeout.

    if (typeof result === "string") {
      return deny(result);
    }

    // Require both browser confirmation
    // and explicit local approval.

    if (
      result !== true ||
      choice !== true
    ) {
      return deny("CONSENT_FAILED");
    }

    // ====================================
    // 5.17. Return approved appeal
    // ====================================

    return {
      ok: true,

      data: appeal
    } as const;
  } catch {
    // Fail closed if interaction fails.

    return deny("CONSENT_FAILED");
  } finally {
    // ====================================
    // 5.18. Cleanup resources
    // ====================================

    active = false;

    // Resolve any remaining decision promise.

    resolveChoice(false);

    // Remove timeout.

    clearTimeout(timer);

    // Remove abort listener.

    signal?.removeEventListener(
      "abort",

      abort
    );

    // Remove page navigation listener.

    window.removeEventListener(
      "pagehide",

      abort
    );

    // Close native dialog.

    dialog.close();

    // Unmount React component.

    root.unmount();

    // Remove temporary DOM element.

    dialog.remove();

    // Allow subsequent consent requests.

    busy = false;
  }
}
