# AI Failure Audit

Homework 3 — Multi-Room Real-Time Chat, S3T Lab 5. ChatGPT assisted with task planning, implementation, and testing.

## Findings and corrections

| Finding | What changed and what was verified |
| --- | --- |
| AF-01 · A state-only submission guard in the Task 8 example could allow two handlers before React rendered the sending state. | The implemented composer uses a synchronous ref in addition to React state. In the local browser test, two immediate submission attempts produced one request. This was a review finding in the example, rather than a reproduced duplicate database write. |
| AF-02 · Task 10 grouped multiple connection states under a reconnecting label. | Task 11 distinguished connection failure, disconnection and reconnection. A local connection interruption and sign-out were exercised. |
| AF-03 · Task 10 made the WebSocket lifetime depend on room subscriptions. | Task 11 tied ownership to the Firebase session. In Edge, one HTTP 101 upgrade and the same socket ID covered 22 messages and six room switches. Sign-out closed the socket and a fresh sign-in opened a new one. |
| AF-04 · Early chat code scrolled to the bottom after every message update. | Task 13 follows new messages when the reader is near the bottom. A local incoming event preserved the position while reading older messages. |
| AF-05 · Direct imports of Vite source modules in the development demo do not carry over to the production build. | Task 14 verified that Express served the compiled bundle and returned HTTP 404 for the development source URL. The WebSocket Network panel is the appropriate production verification surface. |
| AF-06 · An early description of room isolation could be read as a room-membership policy. | Both rooms are accessible to authenticated users. The REST filter, Pusher channel mapping and client subscriptions isolate message history and delivery. A local two-tab test verified routing to the selected room. |
| AF-07 · The first accessibility evidence runner used the wrong viewport after a Lighthouse audit and later omitted the import needed to save screenshots. | The runner restored the mobile viewport and imported the file writer. The final run saved the four evidence screenshots. Lighthouse measured 100/100 in all four audited states. The browser accessibility tree was inspected separately. |
| AF-08 · A Git command was run in the workspace parent instead of the repository. | The repository root was confirmed with Git. The local VS Code terminal default was corrected, and the existing fetch and push remote URLs were verified. |

## Recorded verification

| Test | Local observation | Hosted status |
| --- | --- | --- |
| React build and Express static serving | Clean install and build passed. Express served compiled HTML, CSS and JS. | Pending |
| Health and database | Readiness returned 200 with two test cursors and 503 when the simulated database disconnected. | Pending |
| Google sign-in | Authentication state was exercised with a test client. | Pending |
| Unauthorized and invalid token | Four Express requests returned HTTP 401. | Pending |
| Pusher private authorization | Real SDK signature verified for allowed channels with test credentials. Unknown channel denied. | Pending |
| Real-time delivery and room isolation | Two local browser tabs used the real browser SDK against a local protocol endpoint. | Pending |
| WebSocket lifecycle | 22 messages, six room switches, one connection, zero duplicate bubbles, zero active after sign-out. | Pending |
| Layout and accessibility | 600px drawer, keyboard navigation, 44×44 CSS px targets, contrast 14.39:1 incoming and 6.70:1 outgoing. | Pending |
| Desktop and mobile Lighthouse | 100/100 desktop login and chat, mobile chat and open drawer. | Pending |
| Spoken screen reader output | Chromium accessibility properties inspected. Spoken Narrator output remains pending. | Pending |
| Secret checks | Ignored files and HW3 credential filename history checked. Test backend values excluded from the compiled bundle. | Pending |
| Git history | The repository had 284 commits, including two HW3 milestones, before the final implementation and documentation commits were assembled. | Not applicable |

The local results describe the tests performed, including where cloud services were simulated. A hosted deployment and manual assistive-technology validation require separate observations. See [evidence](evidence/) for browser and Lighthouse captures.
