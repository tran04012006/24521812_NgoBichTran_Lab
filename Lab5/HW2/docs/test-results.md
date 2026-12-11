# Integration and Security Test Results

## Environment

| Item | Verified environment |
| --- | --- |
| Test date | 2026-12-11 |
| OS and browser | Windows, Microsoft Edge 158.0.4370.61 with WebMCP enabled in an isolated browser profile |
| Runtime | Node.js 26.13.1, npm 11.20.0 |
| UI dependencies | `react@19.3.1`, `react-dom@19.3.1` |
| Verification scope | Vite development integration suite and local production preview |

## Automated integration tests

| Test group | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| Evidence validation | 6 | 6 | 0 |
| Telemetry tool | 7 | 7 | 0 |
| Timeline tool | 6 | 6 | 0 |
| Prompt-injection defense | 6 | 6 | 0 |
| Appeal tool security | 5 | 5 | 0 |
| Consent and cancellation | 4 | 4 | 0 |
| Chat Copilot | 4 | 4 | 0 |
| WebMCP tool contracts | 5 | 5 | 0 |
| Agent discovery | 2 | 2 | 0 |
| State integrity | 3 | 3 | 0 |
| **Total** | **48** | **48** | **0** |

The final Task 15 run returned `passRate: "100.0%"` in Edge. The integration suite checked evidence and local storage snapshots. The earlier Task 13 run also verified browser abort, lifecycle cleanup and remount, fallback mode and legacy interaction with a test double. [Integration suite](../src/tests/integrationTests.ts) · [Task 13 commit](https://github.com/tran04012006/24521812_NgoBichTran_Lab/commit/5e95d89)

## Production preview and observed interactions

| Check | Observed result |
| --- | --- |
| Dashboard | The simulated ban notification displayed frame 492 at 8.200 seconds. |
| Chat telemetry and timeline | The telemetry command showed 59.3 average FPS. The timeline command reported a +200 ms ban timestamp difference. |
| Native discovery and execution | Edge discovered all three tools. Native telemetry returned 59.3 average FPS and native timeline comparison returned a 200 ms difference. |
| Native consent review | The modal displayed the case, title and content while the draft count remained zero. |
| Reject | Native execution returned `CONSENT_DENIED` and the draft count stayed at zero. |
| Approve and persist | Native execution saved exactly one `DRAFT` record. Its count remained one after reload. |
| Prompt-injection defense | Chat displayed `SECURITY REQUEST BLOCKED`. Native execution returned `INVALID_INPUT` for an unexpected approval field. |
| Agent discovery assets | The production preview served `/llms.txt` and `/robots.txt`; both files were present at the root of `dist/`. |
| Build and TypeScript | `npm run build` and `tsc --noEmit --noUnusedLocals --noUnusedParameters` passed. |
| ESLint | `npm run lint` returned `Missing script: "lint"`. The TypeScript check above was run separately. |

The demonstration recording covers local chat, native tool discovery and execution, protected write decisions, input rejection, discovery files and the test summary. It was verified at 1280 × 800 with a duration of 116 seconds.

## Scope

The handcam is simulated frame metadata. The agent compatibility checks cover the tested Edge build and the legacy test double. Drafts reside in browser LocalStorage for the demo. Public deployment was omitted at the author's request.
