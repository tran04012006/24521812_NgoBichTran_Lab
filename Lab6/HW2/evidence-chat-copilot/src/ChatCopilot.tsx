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

type Draft = z.infer<typeof draftSchema>;

// ========================================
// 2. Retrieve stored appeal drafts
// ========================================

function loadDrafts(caseId: string) {
  const drafts: Draft[] = [];

  let warning = "";

  try {
    for (const key of Object.keys(localStorage)) {
      // Ignore unrelated application data.

      if (!key.startsWith(draftPrefix)) {
        continue;
      }

      try {
        // Parse and validate stored draft.

        const item = draftSchema.parse(
          JSON.parse(
            localStorage.getItem(key) ?? "null"
          )
        );

        // Verify storage key consistency.

        if (key !== draftPrefix + item.draftId) {
          throw new Error();
        }

        // Only display drafts for current case.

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

  // Display newest drafts first.

  drafts.sort((a, b) =>
    b.createdAtUtc.localeCompare(
      a.createdAtUtc
    )
  );

  return {
    drafts,
    warning
  };
}

// ========================================
// 3. Chat copilot component
// ========================================

export function ChatCopilot({
  caseId
}: {
  caseId: string;
}) {
  // ======================================
  // 3.1. Conversation state
  // ======================================

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [input, setInput] = useState("");

  // ======================================
  // 3.2. Appeal editor state
  // ======================================

  const [editor, setEditor] = useState<{
    title: string;

    reason: string;
  } | null>(null);

  // ======================================
  // 3.3. Loading state
  // ======================================

  const [busy, setBusy] = useState("");

  // ======================================
  // 3.4. Saved draft state
  // ======================================

  const [saved, setSaved] = useState(
    () => loadDrafts(caseId)
  );

  // ======================================
  // 3.5. DOM and request references
  // ======================================

  const log = useRef<HTMLDivElement>(null);

  const active =
    useRef<AbortController | null>(null);

  // ======================================
  // 4. Storage synchronization and cleanup
  // ======================================

  useEffect(() => {
    const refresh = () => {
      setSaved(loadDrafts(caseId));
    };

    window.addEventListener(
      "storage",

      refresh
    );

    return () => {
      // Cancel pending consent operations.

      active.current?.abort();

      // Remove event listener.

      window.removeEventListener(
        "storage",

        refresh
      );
    };
  }, [caseId]);

  // ======================================
  // 5. Automatic message scrolling
  // ======================================

  useEffect(() => {
    if (log.current) {
      log.current.scrollTop =
        log.current.scrollHeight;
    }
  }, [messages, busy]);

  // ======================================
  // 6. Append copilot response
  // ======================================

  function say(
    text: string,

    code?: string
  ) {
    setMessages((m) => [
      ...m,

      {
        from: "Copilot",

        text,

        code
      }
    ]);
  }

  // ======================================
  // 7. Structured error handling
  // ======================================

  function error(e: Failure) {
    say(
      e.code === "CANCELLED"
        ? "Cancelled. Your text is still editable."
        : e.message,

      e.code
    );
  }

  // ======================================
  // 8. Chat command execution
  // ======================================

  async function run(
    text: string,

    review = false
  ) {
    const q = text.trim();

    // Prevent empty messages and
    // concurrent tool execution.

    if (!q || active.current) {
      return;
    }

    const controller =
      new AbortController();

    active.current = controller;

    const { signal } = controller;

    // Display loading indicator.

    setBusy(
      review
        ? "Waiting for approval…"
        : "Checking evidence…"
    );

    // Append user message.

    setMessages((m) => [
      ...m,

      {
        from: "You",

        text: q
      }
    ]);

    try {
      // ==================================
      // 8.1. Manual appeal review
      // ==================================

      if (review && editor) {
        const result = await appeal.execute(
          {
            caseId,

            ...editor
          },

          {
            signal,

            // Human-facing interaction adapter.
            // The existing consent dialog still
            // requires explicit user approval.

            requestUserInteraction:
              (ask) => ask()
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
      // 8.2. Clear message input
      // ==================================

      setInput("");

      // Yield to the browser before processing.

      await new Promise((resolve) =>
        setTimeout(resolve, 0)
      );

      if (signal.aborted) {
        return;
      }

      // ==================================
      // 8.3. Validate evidence context
      // ==================================

      const ids =
        q.toUpperCase().match(
          /CASE-\d+/g
        ) ?? [];

      if (
        ids.some((id) => id !== caseId)
      ) {
        return say(
          "Select the requested case " +
          "in the dashboard first.",

          "CASE_MISMATCH"
        );
      }

      // ==================================
      // 8.4. Identify requested operation
      // ==================================

      const draft =
        /^(draft|prepare|write|create) (an? )?(community )?appeal[.!]?$/i
          .test(q);

      const both =
        draft ||
        /\b(summary|summarize|evidence)\b/i
          .test(q);

      const metrics =
        both ||
        /\b(fps|telemetry|recoil|desync|stability)\b/i
          .test(q);

      const timing =
        both ||
        /\b(timeline|frames?|timestamp|handcam|ban)\b/i
          .test(q);

      // Handle unsupported commands.

      if (!metrics && !timing) {
        return say(
          "Try “Show telemetry”, " +
          "“Compare timeline” or “Draft appeal”.",

          "UNKNOWN_REQUEST"
        );
      }

      const lines: string[] = [];

      // ==================================
      // 8.5. Execute telemetry tool
      // ==================================

      if (metrics) {
        const r = await telemetry.execute({
          caseId
        });

        if (!r.ok) {
          return error(r.error);
        }

        const d = r.data;

        lines.push(
          `${d.averageFps} FPS · ` +
          `${d.fpsStabilityPercent}% stability · ` +
          `${d.verticalRecoilDegrees}° recoil · ` +
          `${d.desyncMs} ms desync.`
        );
      }

      // ==================================
      // 8.6. Execute timeline tool
      // ==================================

      if (timing) {
        const r = await timeline.execute({
          caseId
        });

        if (r.ok) {
          const d = r.data;

          lines.push(
            `Event minus ban: ` +
            `${d.differenceMs} ms ` +
            `(${d.frameDifference} frames ` +
            `at ${d.recordingFps} FPS). ` +
            `Positive means later.`
          );
        } else {
          // Preserve successful telemetry when
          // timeline comparison is unavailable.

          if (!draft && lines.length) {
            say(lines.join("\n"));
          }

          // An appeal may still describe
          // insufficient recording coverage.

          if (
            !draft ||
            ![
              "AFTER_END",
              "BEFORE_START"
            ].includes(r.error.code)
          ) {
            return error(r.error);
          }

          lines.push(r.error.message);
        }
      }

      if (signal.aborted) {
        return;
      }

      // ==================================
      // 8.7. Prepare editable appeal
      // ==================================

      if (draft) {
        // Protect existing unsaved content.

        if (editor) {
          return say(
            "Finish or discard your current " +
            "draft first."
          );
        }

        setEditor({
          title:
            "Ban review for " + caseId,

          reason:
            "Please review the following evidence.\n" +
            lines.join("\n")
        });

        return say(
          "Edit the draft below, " +
          "then select Review draft."
        );
      }

      // ==================================
      // 8.8. Display evidence response
      // ==================================

      say(lines.join("\n"));
    } catch {
      say(
        "Could not complete this request.",

        "REQUEST_FAILED"
      );
    } finally {
      // Release execution lock.

      active.current = null;

      if (!signal.aborted) {
        setBusy("");
      }
    }
  }

  // ======================================
  // 9. Chat interface
  // ======================================

  return (
    <aside className="copilot">

      {/* Case context */}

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

      {/* Suggested prompts */}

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

      {/* Message input */}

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

      {/* Editable appeal draft */}

      {editor && (
        <form
          onSubmit={(e) => {
            e.preventDefault();

            void run(
              "Review draft",

              true
            );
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

      {/* Saved appeal drafts */}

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
              {d.title}
            </summary>

            <time>
              {d.createdAtUtc}
            </time>

            <p>
              {d.reason}
            </p>
          </details>
        ))}
      </details>
    </aside>
  );
}
