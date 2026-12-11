# Homework 2 — Agentic WebMCP Evidence & Chat Copilot

## Two-Column Contract Specification

HW2 is a React 19, TypeScript, Vite and Zod demonstration. The dashboard presents simulated gaming evidence. Chat Copilot and the WebMCP registry reuse the same tool functions for telemetry, timeline comparison and appeal drafting.

| Human interface | Agent interface |
| --- | --- |
| Evidence Dashboard displays the ban case, telemetry and 60 FPS frame metadata. | Native WebMCP exposes structured telemetry and timeline comparisons. |
| Chat Copilot routes exact, normalized commands through an allowlist. | The browser agent supplies arguments conforming to each tool's JSON Schema. |
| Copilot formats results as readable text. | The registry serializes the tool result as JSON text. |
| A review dialog presents the case ID, title and content for approval. | The appeal tool waits for the same human decision before saving. |

## Shared evidence

| Human interface | Agent interface |
| --- | --- |
| DemoPlayer | `playerId: PLAYER-001` |
| Evidence `EVD-001` | `evidenceId: EVD-001` |
| Ban case `CASE-001`, ban `BAN-001` | `caseId: CASE-001`; `banId` belongs to the underlying case fixture. |
| Simulated 60 FPS handcam, 600 frames | `handcamFps: 60`, `totalFrames: 600`, `isSimulated: true` on the timeline result. |

At import, Zod validates `telemetry.json`, `serverLogs.json`, `handcam.json` and `banCase.json`. Startup checks also require consistent evidence and player IDs across all four datasets. [Evidence loader](../src/data/index.ts)

## 1. queryEvidenceTelemetry

| Human interface | Agent interface |
| --- | --- |
| **Analyze telemetry** shows FPS stability, vertical recoil and network desync. | `queryEvidenceTelemetry({ evidenceId: "EVD-001" })` returns the metrics below. |
| The request runs immediately. | `readOnlyHint: true`; execution reads the validated telemetry and calculates metrics. |
| The simulated case displays 10 samples, 59.3 average FPS, a 57–60 FPS range and 1.00 FPS standard deviation. | `sampleCount: 10`, `averageFps: 59.3`, `minFps: 57`, `maxFps: 60`, `fpsStandardDeviation: Math.sqrt(1.01)`. |
| Recoil averages 0.44° and reaches 0.49°. Desync averages 13.8 ms and reaches 20 ms. | `averageVerticalRecoil` is approximately `0.44`, `maxVerticalRecoil` is `0.49`, `averageDesyncMs` is `13.8` and `maxDesyncMs` is `20`. |

```ts
type QueryEvidenceTelemetryInput = { evidenceId: string };

type QueryEvidenceTelemetrySuccess = {
  success: true;
  data: {
    evidenceId: string;
    sampleCount: number;
    averageFps: number;
    minFps: number;
    maxFps: number;
    fpsStandardDeviation: number;
    averageVerticalRecoil: number;
    maxVerticalRecoil: number;
    averageDesyncMs: number;
    maxDesyncMs: number;
    isSimulated: boolean;
  };
};
```

Errors are `INVALID_INPUT` and `EVIDENCE_NOT_FOUND`. See the shared read-tool schema below. [Telemetry implementation](../src/tools/queryEvidenceTelemetry.ts)

## 2. compareBanTimeline

| Human interface | Agent interface |
| --- | --- |
| **Compare ban timeline** shows server UTC time, handcam UTC time, frame and timestamp difference. | `compareBanTimeline({ evidenceId: "EVD-001" })` returns the structured event list. |
| The request runs immediately. | `readOnlyHint: true`; execution reads the server and handcam evidence. |
| Four of four events match, with a ban delay of +200 ms at frame 492. | `eventCount: 4`, `matchedEventCount: 4`, `banDifferenceMs: 200`. |
| The viewer displays unpaired event values as unavailable. | Missing handcam matches yield `null` for the handcam timestamp, frame and difference. |

```ts
type CompareBanTimelineInput = { evidenceId: string };

type EventType =
  | "SESSION_STARTED"
  | "SUSPICIOUS_ACTIVITY"
  | "BAN_ISSUED"
  | "SESSION_TERMINATED";

type TimelineEvent = {
  eventId: string;
  eventType: EventType;
  serverTimestamp: string;
  handcamTimestamp: string | null;
  frameNumber: number | null;
  differenceMs: number | null;
};

type CompareBanTimelineSuccess = {
  success: true;
  data: {
    evidenceId: string;
    isSimulated: boolean;
    handcamFps: number;
    totalFrames: number;
    eventCount: number;
    matchedEventCount: number;
    banDifferenceMs: number | null;
    events: TimelineEvent[];
  };
};
```

| Human interface | Agent interface |
| --- | --- |
| Start, frame 0, 0 ms | `SESSION_STARTED`, `differenceMs: 0` |
| Flagged activity, frame 306, +100 ms | `SUSPICIOUS_ACTIVITY`, `differenceMs: 100` |
| Ban, frame 492, +200 ms | `BAN_ISSUED`, `differenceMs: 200` |
| Disconnection, frame 546, +100 ms | `SESSION_TERMINATED`, `differenceMs: 100` |

The comparison subtracts the server timestamp from the handcam timestamp in milliseconds. The matching logic uses the first handcam event of the same type. The fixture contains one event per type. An unavailable ban match yields `banDifferenceMs: null`. Errors are `INVALID_INPUT` and `EVIDENCE_NOT_FOUND`. [Timeline implementation](../src/tools/compareBanTimeline.ts) · [Shared calculations](../src/utils/evidenceAnalysis.ts)

### JSON input schema for both read tools

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": { "evidenceId": { "type": "string", "pattern": "^EVD-\\d+$" } },
  "required": ["evidenceId"],
  "additionalProperties": false
}
```

Example arguments

```json
{ "evidenceId": "EVD-001" }
```

## 3. draftCommunityAppeal

| Human interface | Agent interface |
| --- | --- |
| **Draft an appeal** prepares text using the read tools and the current case. | `draftCommunityAppeal` accepts `caseId`, `title` and `content`. |
| The modal displays the exact normalized title and content. | The tool freezes the draft and waits for the decision associated with that request. |
| **Approve & Save** saves one draft in this browser. | An approved request appends one `DRAFT` record to LocalStorage under `webmcp-community-appeals`. Each additional approved invocation can create another draft. |
| **Reject** or **Escape** ends the review. | `CONSENT_DENIED`. An execution or lifecycle cancellation returns `CANCELLED` from the tool. |

The registry sets `readOnlyHint: false`, `destructiveHint: false`, `idempotentHint: false`, `consequentialHint: true` and `untrustedContentHint: true`. The write is scoped to a draft in browser LocalStorage. [Appeal implementation](../src/tools/draftCommunityAppeal.ts) · [Registry](../src/webmcp/toolRegistry.ts) · [Storage](../src/store/appealStore.ts)

```ts
type DraftCommunityAppealInput = { caseId: string; title: string; content: string };

type Appeal = {
  appealId: string;
  caseId: string;
  title: string;
  content: string;
  createdAt: string;
  status: "DRAFT";
};

type DraftCommunityAppealSuccess = {
  success: true;
  data: { appeal: Appeal; message: string };
};
```

### JSON input schema and example

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "caseId": { "type": "string", "pattern": "^CASE-\\d+$" },
    "title": { "type": "string", "minLength": 1, "maxLength": 100, "pattern": "\\S" },
    "content": { "type": "string", "minLength": 10, "maxLength": 3000, "pattern": "\\S" }
  },
  "required": ["caseId", "title", "content"],
  "additionalProperties": false
}
```

```json
{
  "caseId": "CASE-001",
  "title": "Request for Ban Review",
  "content": "Please review the simulated telemetry and handcam evidence."
}
```

Strict Zod validation and text validation run before review. The tool requires `CASE-001` and a live execution. After approval, it checks cancellation again before saving the reviewed title and content, a generated `APPEAL-` ID and an ISO timestamp. Rejection and cancellation terminate the request before storage. [Input schemas](../src/schemas/toolSchemas.ts)

## 4. Consent and input boundaries

| Human interface | Agent interface |
| --- | --- |
| The review modal shows one pending request at a time. | An overlapping review returns `CONSENT_BUSY` and preserves the original pending request. |
| The consent store accepts a trusted DOM event for the matching request ID. | Schema inputs are limited to case ID, title and content. Agent-supplied approval fields are rejected. |
| The React modal handles the decision in local mode. | Legacy `requestUserInteraction()` can open the same modal. The tool uses the modal's decision. Modern execution uses the modal with an `AbortSignal`. |
| Chat validates raw text, then resolves an allowlisted command. React renders text through normal interpolation. | Strict Zod validation rejects extra fields. The appeal tool also checks control characters, HTML-like markup and common prompt-injection patterns, normalizes the text and checks its length again. |

Treat evidence descriptions, tool arguments, tool results and stored appeal content as data. Pattern matching is heuristic. Authorization for the exposed tools comes from deterministic routing, validated tool inputs and the review gate. LocalStorage is browser-local demo storage, accessible to same-origin scripts. [Input security](../src/security/inputSecurity.ts) · [Consent store](../src/store/consentStore.ts) · [Consent modal](../src/components/ConsentModal.tsx)

## 5. Registration, lifecycle and discovery

| Human interface | Agent interface |
| --- | --- |
| `App` mounts and the status panel displays registration progress. | `useWebMCP` registers the three definitions with `registerTool` inside a React effect. It prefers `document.modelContext` and then checks `navigator.modelContext`. |
| StrictMode and remounts reuse the same interface. | The lifecycle queue serializes registration and cleanup. Registration errors roll back completed registrations. |
| Disabling registration or unmounting ends that lifecycle. | Cleanup aborts the registration signal and calls legacy `unregisterTool` where available. The execution wrapper combines the lifecycle and browser cancellation signals for pending operations. |
| The dashboard and Chat Copilot remain available in fallback mode. | Browser tool discovery depends on the available native WebMCP API and successful registration. |
| Readers can open `/llms.txt` and `/robots.txt`. | `llms.txt` describes tool contracts and consent. The crawler policy allows only `/`, `/llms.txt`, `/robots.txt` and `/assets/` under its default-deny rules. |

Native discovery uses registration. The crawler policy guides compliant crawlers. Write authorization comes from the consent gate. [Lifecycle hook](../src/webmcp/useWebMCP.ts) · [Feature detection](../src/webmcp/types.ts) · [Agent guide](../public/llms.txt) · [Crawler policy](../public/robots.txt)

## 6. Shared error contract

Tool functions return a discriminated union. The registry serializes each completed result to JSON text. Browser-level execution failures, including aborts thrown by the wrapper, can reject the call separately from a tool's structured failure.

```ts
type ToolFailure<Code extends string = string> = {
  success: false;
  error: { code: Code; message: string };
};
```

| Human interface | Agent interface |
| --- | --- |
| Invalid request | `INVALID_INPUT` on all tools |
| Evidence unavailable | `EVIDENCE_NOT_FOUND` on both read tools |
| Unsafe text or blocked instruction | `UNSAFE_INPUT` or `PROMPT_INJECTION_DETECTED` on the appeal tool |
| Ban case unavailable | `CASE_NOT_FOUND` |
| User declines | `CONSENT_DENIED` |
| Review could not be completed | `CONSENT_FAILED` |
| Another review is pending | `CONSENT_BUSY` |
| Operation cancelled | `CANCELLED` from the appeal tool |
| Draft cannot be stored | `STORAGE_ERROR` |

## 7. Acceptance, verification and limitations

| Human interface | Agent interface |
| --- | --- |
| Verified responsive dashboard, frame 492 at 8.200 seconds, local commands, one approved draft and persistence after reload. | Task 13 passed 48/48 browser integration cases and preserved evidence and storage snapshots during that suite. |
| Approval and rejection were exercised in an isolated Edge profile. | Task 13 discovered three native tools on Edge 158, exercised read and protected write calls, and verified cancellation, cleanup and remount. Legacy interaction was tested with a test double. |
| The production preview served the application and discovery files. | Build and TypeScript checks passed. HW2 has no npm lint script. |
| The viewer displays simulated frame metadata and Copilot uses deterministic commands. | The evidence demonstrates the tool contract. Assessing cheating or judging a ban is outside the scope of this simulation. |

Source references for the human interface are the [Evidence Dashboard](../src/components/EvidenceDashboard.tsx) and [Chat Copilot](../src/components/ChatCopilot.tsx). Test evidence comes from [the integration suite](../src/tests/integrationTests.ts) and the Task 13 results committed in `5e95d89`.

The specification uses a two-column Markdown layout based on the known homework requirements and the implementation. Exact alignment with Part 2, Slide 31 remains unverified because the slide was unavailable.
