# Agentic WebMCP Evidence & Chat Copilot

Homework 2 · Ngo Bich Tran · Student ID 24521812

A React 19 application for exploring simulated gaming evidence, comparing server events with simulated 60 FPS handcam frames, and reviewing local community appeal drafts. The Evidence Dashboard and Chat Copilot share validated data and tool logic with the browser agent interface.

## Submission links

- [GitHub project folder](https://github.com/tran04012006/24521812_NgoBichTran_Lab/tree/main/Lab5/HW2)
- [Dual-interface demonstration video](https://drive.google.com/file/d/1K2-QWQVpvc3SV8Yfo4HOmcqwZSU7o6t-/view?usp=drivesdk) — uploaded. Viewer access for anyone with the link is pending.
- [Two-column contract specification](docs/contract-specification.md)
- [Integration and security test results](docs/test-results.md)
- [Task decomposition](task_decomposition.md)

The production build was verified locally. Public deployment was omitted at the author's request.

## Setup

Use Node.js 20.19 or later on Node 20, or Node.js 22.12 or later, with npm and Git. Final verification used Node.js 26.13.1 and npm 11.20.0.

```bash
git clone https://github.com/tran04012006/24521812_NgoBichTran_Lab.git
cd 24521812_NgoBichTran_Lab/Lab5/HW2
npm ci
npm run dev
```

Open <http://localhost:5173>. A compatible browser can expose the native agent tools. The Evidence Dashboard and Chat Copilot also work in fallback mode.

```bash
npm run build
npm run preview
```

Open <http://localhost:4173> for the production preview. Vite generates the static site in `dist/`, including `llms.txt` and `robots.txt` at the root. [Vite static asset documentation](https://vite.dev/guide/assets.html#the-public-directory)

## Interfaces and tools

| Human command | WebMCP tool | Inputs | Permission and output |
| --- | --- | --- | --- |
| Analyze telemetry | `queryEvidenceTelemetry` | `evidenceId` | Read-only. Returns FPS statistics, recoil, desync and sample count. |
| Compare ban timeline | `compareBanTimeline` | `evidenceId` | Read-only. Returns paired timestamps, handcam frames and event differences. |
| Draft an appeal | `draftCommunityAppeal` | `caseId`, `title`, `content` | Write with consent. Returns the locally saved draft or a structured error. |

```json
{ "evidenceId": "EVD-001" }
```

```json
{
  "caseId": "CASE-001",
  "title": "Request for Ban Review",
  "content": "Please review the simulated telemetry and handcam evidence."
}
```

Telemetry for `EVD-001` averages 59.3 FPS, 0.44° vertical recoil and 13.8 ms desync. The simulated ban notification matches handcam frame 492 at 8.200 seconds, 200 ms after the server event.

## Architecture and authorization

```mermaid
flowchart LR
    H[Human user] --> D[Evidence Dashboard]
    H --> C[Chat Copilot]
    A[Browser agent] --> R[WebMCP registry]
    C --> T[Shared tools and validation]
    R --> T
    D --> E[Validated simulated evidence]
    T -->|Read operations| E
    T -->|Appeal request| M[Human review modal]
    M -->|Approve and save| S[Browser LocalStorage]
    M -->|Reject or cancel| F[Structured result]
```

Strict Zod schemas reject unexpected fields. Chat commands use an explicit allowlist, and text validation checks unsafe markup, hidden control characters and common instruction-override patterns. The appeal modal shows the exact normalized draft. **Approve & Save** creates one local `DRAFT` record. Rejection or cancellation ends the request before storage.

The React effect registers the tools with `document.modelContext` when available and checks `navigator.modelContext` for legacy support. Cleanup aborts registration and pending operations, and calls the legacy unregistration method when available. Legacy `requestUserInteraction()` can invoke the same review flow.

## Native WebMCP setup

On a compatible Chrome build, open `chrome://flags/#enable-webmcp-testing`, enable **WebMCP for testing** if needed, relaunch, and open the application. **WebMCP Agent Ready** indicates successful registration. Use the browser's tool inspector or `document.modelContext.getTools()` to discover the three tools. [Chrome WebMCP guide](https://developer.chrome.com/docs/ai/webmcp) · [Imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api)

```js
const context = document.modelContext ?? navigator.modelContext;
const tools = await context.getTools();
const telemetry = tools.find((tool) => tool.name === "queryEvidenceTelemetry");
console.log(await context.executeTool(telemetry, { evidenceId: "EVD-001" }));
```

The `getTools()` example targets newer WebMCP implementations. Final verification used Edge 158 with the WebMCP feature enabled in an isolated profile.

## Tests and discovery

Run the browser integration suite from the development page's console.

```js
const { runIntegrationTests } = await import("/src/tests/integrationTests.ts");
await runIntegrationTests();
```

The final run passed **48 of 48** automated cases. A separate production-preview run exercised all three native tools, approval, rejection, persistence and blocked input. `npm run build` and the following TypeScript check passed.

```bash
npx tsc --noEmit --noUnusedLocals --noUnusedParameters
```

HW2 has no npm lint script. See the [test report](docs/test-results.md) for the measured results and scope.

- `/llms.txt` documents tool inputs, permissions and the review gate.
- `/robots.txt` allows the root, the two discovery files and `/assets/` for compliant crawlers.

## Project layout and limitations

| Path | Contents |
| --- | --- |
| `src/components/`, `src/utils/` | Human interface, chat routing and evidence calculations |
| `src/tools/`, `src/webmcp/` | Tool implementations, registry and lifecycle |
| `src/data/`, `src/schemas/`, `src/security/`, `src/store/` | Simulated data, validation, consent and draft storage |
| `src/tests/`, `docs/`, `public/` | Integration suite, documentation and agent discovery |

The handcam shows frame metadata, and Copilot uses deterministic commands. Drafts are scoped to the browser origin. Pattern matching is heuristic and the application is an educational client-side demonstration. The contract uses the known assignment requirements. Exact formatting against Part 2, Slide 31 remains unverified.
