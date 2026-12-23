import type { z } from "zod";
import {
  useEffect,
  useRef,
  useState
} from "react";
import {
  queryEvidenceTelemetryTool as telemetry
} from "./tools/queryEvidenceTelemetry";
import {
  compareBanTimelineTool as timeline
} from "./tools/compareBanTimeline";
import {
  draftCommunityAppealTool as appeal,
  draftPrefix,
  draftSchema
} from "./tools/draftCommunityAppeal";
import { appealInput } from "./validation/schemas";
import "./chat.css";

// ========================================
// 1. Chat data types
// ========================================

type Message = {
  from: "You" | "Copilot";
  text: string;
  code?: string;
};

type Failure = {
  code: string;
  message: string;
};

type Draft = z.infer<
  typeof draftSchema
>;

// ========================================
// 2. Trusted command allowlist
// ========================================

function command(text: string) {
  // Restrict command length and characters.
  if (
    text.length > 500 ||
    /[^a-zA-Z0-9 ?.!-]/.test(text)
  ) {
    return null;
  }

  // Normalize supported command formatting.
  const q = text
    .trim()
    .toLowerCase()
    .replace(/[.?!]$/, "")
    .replace(/ +/g, " ");

  // Telemetry commands.
  if (
    /^(show |check |what is )?(my )?(telemetry|fps|stability|recoil|desync)$/
      .test(q)
  ) {
    return "metrics";
  }

  // Timeline commands.
  if (
    /^(compare |check |show )?(the )?(ban |handcam )?(timeline|handcam|frames|timestamp)$/
      .test(q)
  ) {
    return "timing";
  }

  // Combined evidence commands.
  if (
    /^(summary|evidence|(show|summarize) (my )?evidence)$/
      .test(q)
  ) {
    return "summary";
  }

  // Appeal preparation commands.
  // These only prepare editable content.
  if (
    /^(draft|prepare|write|create) (an? )?(community )?appeal$/
      .test(q)
  ) {
    return "draft";
  }

  // Reject every unsupported command.
  return null;
}

// ========================================
// 3. Application-controlled explanations
// ========================================

const coverage = new Map([
  [
    "AFTER_END",
    "The recording ended at or before the ban."
  ],
  [
    "BEFORE_START",
    "The ban occurred before the recording started."
  ]
]);

// ========================================
// 4. Safely retrieve stored drafts
// ========================================

function loadDrafts(caseId: string) {
  const drafts: Draft[] = [];
  let warning = "";

  try {
    for (const key of Object.keys(localStorage)) {
      // Only read application-owned records.
      if (!key.startsWith(draftPrefix)) {
        continue;
      }

      try {
        // Treat LocalStorage as untrusted data.
        const item = draftSchema.parse(
          JSON.parse(
            localStorage.getItem(key) ?? "null"
          )
        );

        // Verify storage key consistency.
        if (
          key !== draftPrefix + item.draftId
        ) {
          throw new Error();
        }

        // Restrict drafts to selected case.
        if (item.caseId === caseId) {
          drafts.push(item);
        }
      } catch {
        warning =
          "Some invalid drafts were skipped.";
      }
    }
  } catch {
    warning =
      "Browser storage is unavailable.";
  }

  // Sort newest drafts first.
  drafts.sort((a, b) =>
    b.createdAtUtc.localeCompare(
      a.createdAtUtc
    )
  );

  return { drafts, warning };
}

// ========================================
// 5. Chat copilot component
// ========================================

export function ChatCopilot({
  caseId
}: {
  caseId: string;
}) {
  // Conversation state.
  const [messages, setMessages] =
    useState<Message[]>([]);
  const [input, setInput] = useState("");

  // Appeal editor state.
  const [editor, setEditor] = useState<{
    title: string;
    reason: string;
  } | null>(null);

  // Loading state.
  const [busy, setBusy] = useState("");

  // Saved draft state.
  const [saved, setSaved] = useState(
    () => loadDrafts(caseId)
  );

  // DOM and request references.
  const log = useRef<HTMLDivElement>(null);
  const active =
    useRef<AbortController | null>(null);

  // ======================================
  // 6. Lifecycle management
  // ======================================

  useEffect(() => {
    const refresh = () => {
      setSaved(
        loadDrafts(caseId)
      );
    };

    window.addEventListener(
      "storage",
      refresh
    );

    return () => {
      // Abort pending operations.
      active.current?.abort();

      // Remove storage listener.
      window.removeEventListener(
        "storage",
        refresh
      );
    };
  }, [caseId]);

  // ======================================
  // 7. Automatic message scrolling
  // ======================================

  useEffect(() => {
    if (log.current) {
      log.current.scrollTop =
        log.current.scrollHeight;
    }
  }, [messages, busy]);

  // ======================================
  // 8. Append copilot response
  // ======================================

  function say(
    text: string,
    code?: string
  ) {
    setMessages((m) => [
      ...m,
      { from: "Copilot", text, code }
    ]);
  }

  // ======================================
  // 9. Safe error presentation
  // ======================================

  function error(e: Failure) {
    const message =
      coverage.get(e.code) ??
      (
        e.code === "CANCELLED"
          ? "Cancelled. Your text is still editable."
          : "The request could not be completed. Check the case and try again."
      );

    say(
      message,
      e.code
    );
  }

  // ======================================
  // 10. Controlled command execution
  // ======================================

  async function run(
    text: string,
    review = false
  ) {
    // Reject empty or concurrent requests.
    if (
      !text.trim() ||
      active.current
    ) {
      return;
    }

    // Only the dedicated review form
    // can request a write operation.
    const action = review
      ? "review"
      : command(text);

    // Reject unsupported commands.
    if (!action) {
      const ids =
        text.toUpperCase().match(
          /CASE-\d+/g
        ) ?? [];

      if (
        ids.some((id) => id !== caseId)
      ) {
        return say(
          "Select that case first.",
          "CASE_MISMATCH"
        );
      }

      return say(
        "Try Show telemetry, Compare timeline, " +
          "Summarize evidence or Draft appeal.",
        "UNKNOWN_REQUEST"
      );
    }

    const q = text.trim();
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;

    // Loading indicator.
    setBusy(
      review
        ? "Waiting for approval…"
        : "Checking evidence…"
    );

    // Record accepted user command.
    setMessages((m) => [
      ...m,
      { from: "You", text: q }
    ]);

    try {
      // ==================================
      // 10.1. Explicit appeal review
      // ==================================

      if (action === "review") {
        if (!editor) {
          return;
        }

        // Validate editable appeal content.
        const checked = appealInput.safeParse({
          caseId,
          title: editor.title,
          reason: editor.reason
        });

        if (!checked.success) {
          return say(
            "Check text length, angle brackets " +
              "and hidden characters.",
            "INVALID_INPUT"
          );
        }

        // Execute the existing consent-gated
        // appeal tool.
        const result = await appeal.execute(
          checked.data,
          {
            signal,

            // Human-interface adapter.
            // The confirmation dialog still
            // requires explicit approval.
            requestUserInteraction: (ask) =>
              ask()
          }
        );

        if (signal.aborted) {
          return;
        }

        if (!result.ok) {
          return error(result.error);
        }

        // Clear editor after successful save.
        setEditor(null);

        // Refresh saved drafts.
        setSaved(loadDrafts(caseId));

        return say(
          "Draft saved locally. " +
            "Open Saved drafts to review it. " +
            "Nothing was submitted."
        );
      }

      // ==================================
      // 10.2. Prepare read-only operation
      // ==================================

      setInput("");

      await new Promise((resolve) =>
        setTimeout(resolve, 0)
      );

      if (signal.aborted) {
        return;
      }

      const draft = action === "draft";
      const metrics = action !== "timing";
      const timing = action !== "metrics";
      const lines: string[] = [];

      // ==================================
      // 10.3. Retrieve telemetry
      // ==================================

      if (metrics) {
        const r = await telemetry.execute({
          caseId
        });

        if (!r.ok) {
          return error(r.error);
        }

        const d = r.data;

        // Build text using validated numbers.
        lines.push(
          `${d.averageFps} FPS · ` +
            `${d.fpsStabilityPercent}% stability · ` +
            `${d.verticalRecoilDegrees}° recoil · ` +
            `${d.desyncMs} ms desync.`
        );
      }

      // ==================================
      // 10.4. Retrieve timeline analysis
      // ==================================

      if (timing) {
        const r = await timeline.execute({
          caseId
        });

        if (r.ok) {
          const d = r.data;

          // Build response from validated
          // numeric data and fixed wording.
          lines.push(
            `Event minus ban: ` +
              `${d.differenceMs} ms ` +
              `(${d.frameDifference} frames ` +
              `at ${d.recordingFps} FPS). ` +
              `Positive means later.`
          );
        } else {
          if (!draft && lines.length) {
            say(lines.join("\n"));
          }

          // Select a predefined explanation.
          // Never copy an external error message
          // into generated appeal content.
          const note = coverage.get(r.error.code);

          if (!draft || !note) {
            return error(r.error);
          }

          lines.push(note);
        }
      }

      if (signal.aborted) {
        return;
      }

      // ==================================
      // 10.5. Prepare editable appeal
      // ==================================

      if (draft) {
        if (editor) {
          return say(
            "Finish or discard your current " +
              "draft first."
          );
        }

        // Only update temporary React state.
        // No persistence occurs here.
        setEditor({
          title: "Ban review for " + caseId,
          reason:
            "Please review the following evidence.\n" +
            lines.join("\n")
        });

        return say(
          "Edit the draft below, " +
            "then select Review draft."
        );
      }

      // Display validated evidence.
      say(lines.join("\n"));
    } catch {
      // Do not expose internal exceptions.
      say(
        "Could not complete this request.",
        "REQUEST_FAILED"
      );
    } finally {
      active.current = null;

      if (!signal.aborted) {
        setBusy("");
      }
    }
  }

  // ======================================
  // 11. Safe React rendering
  // ======================================

  return (
    <aside className="copilot">
      {/* Selected evidence context */}
      <small>
        LOCAL COMMANDS · {caseId}
      </small>

      <h2>
        Chat copilot
      </h2>

      {/* Conversation history */}
      <div
        className="history"
        role="log"
        aria-label="Conversation"
        ref={log}
        tabIndex={0}
      >
        <p>
          Ask about this case or prepare
          an appeal for review.
        </p>

        {messages.map((m, i) => (
          <p key={i}>
            <strong>
              {m.from}
            </strong>
            {" "}
            {m.code && (
              <code>
                {m.code}
              </code>
            )}
            <br />
            {m.text}
          </p>
        ))}
      </div>

      {/* Loading indicator */}
      <div role="status">
        {busy}
      </div>

      {/* Trusted suggested prompts */}
      <div className="prompts">
        {[
          "Show telemetry",
          "Compare timeline",
          "Draft appeal"
        ].map((q) => (
          <button
            key={q}
            disabled={!!busy}
            onClick={() => run(q)}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(input);
        }}
      >
        <input
          aria-label="Message"
          placeholder="Ask about FPS or frames"
          maxLength={500}
          value={input}
          onChange={(e) =>
            setInput(e.target.value)
          }
        />

        <button
          disabled={
            !!busy || !input.trim()
          }
        >
          Send
        </button>
      </form>

      {/* Editable appeal form */}
      {editor && (
        <form
          onSubmit={(e) => {
            e.preventDefault();

            if (e.isTrusted) {
              void run(
                "Review draft",
                true
              );
            }
          }}
        >
          <label>
            Title
            <input
              required
              maxLength={120}
              value={editor.title}
              onChange={(e) =>
                setEditor({
                  ...editor,
                  title: e.target.value
                })
              }
            />
          </label>

          <label>
            Reason
            <textarea
              required
              rows={6}
              maxLength={2000}
              value={editor.reason}
              onChange={(e) =>
                setEditor({
                  ...editor,
                  reason: e.target.value
                })
              }
            />
          </label>

          <button
            disabled={
              !!busy ||
              !editor.title.trim() ||
              !editor.reason.trim()
            }
          >
            Review draft
          </button>

          <button
            type="button"
            disabled={!!busy}
            onClick={() => setEditor(null)}
          >
            Discard
          </button>
        </form>
      )}

      {/* Safe stored draft viewer */}
      <details
        onToggle={(e) => {
          if (e.currentTarget.open) {
            setSaved(
              loadDrafts(caseId)
            );
          }
        }}
      >
        <summary>
          Saved drafts · {caseId}
        </summary>

        <button
          onClick={() =>
            setSaved(loadDrafts(caseId))
          }
        >
          Refresh
        </button>

        {saved.warning && (
          <p>
            {saved.warning}
          </p>
        )}

        {!saved.drafts.length && (
          <p>
            No readable drafts for this case.
          </p>
        )}

        {saved.drafts.map((d) => (
          <details key={d.draftId}>
            <summary>
              Draft ·{" "}
              <bdi>
                {d.title}
              </bdi>
            </summary>

            <time>
              {d.createdAtUtc}
            </time>

            <p>
              <bdi>
                {d.reason}
              </bdi>
            </p>
          </details>
        ))}
      </details>
    </aside>
  );
}
