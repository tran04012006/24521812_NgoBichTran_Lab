# Homework 2 — Agentic WebMCP Evidence & Chat Copilot

## Project Rules

1. Make more than 10 meaningful Git commits.
2. Provide source code directly without downloadable files.
3. Use React 19.
4. Update task_decomposition.md before implementing each task.
5. Provide complete source code for every created or modified file.
6. Implement only mandatory requirements using the simplest approach.

## Task Decomposition

- [x] Task 1: Project Setup
- [x] Task 2: Prepare Evidence Data
- [x] Task 3: Data Types and Validation Schemas
- [x] Task 4: Evidence Dashboard
- [x] Task 5: Chat Copilot Interface
- [x] Task 6: queryEvidenceTelemetry Tool
- [x] Task 7: compareBanTimeline Tool
- [x] Task 8: draftCommunityAppeal Tool
- [x] Task 9: WebMCP Registration and Lifecycle
- [x] Task 10: Human-in-the-Loop Consent Gate
- [x] Task 11: Prompt-Injection Defense
- [x] Task 12: Agent Discovery and Crawler Policy
- [x] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 13 — Integration and Testing

#### Objective

Verify the correctness, security and integration
of the complete WebMCP application.

#### Implementation Steps

1. Create an automated integration test module.
2. Test all evidence datasets.
3. Test telemetry calculations.
4. Test timeline comparisons.
5. Test strict tool input validation.
6. Test prompt-injection defenses.
7. Test consent cancellation and concurrency.
8. Verify that unauthorized requests cannot save appeals.
9. Verify WebMCP registration and lifecycle manually.
10. Verify human approval and rejection manually.
11. Verify agent discovery files.
12. Verify the production build and lint.
13. Record actual test results.
14. Commit the changes.

#### Acceptance Criteria

- All automated integration tests pass.
- Read-only tools do not modify evidence.
- Invalid and malicious requests are rejected.
- No unauthorized appeal drafts are saved.
- Human approval creates exactly one draft.
- Human rejection does not modify storage.
- All three tools register in a supported browser.
- Lifecycle cleanup removes registered tools.
- Unsupported browsers retain the human interface.
- Agent discovery files are publicly accessible.
- Production build and lint succeed.

#### Git Commit

test: add integration and security verification

#### Verified Results

| Check | Observed result |
| --- | --- |
| Browser integration suite | 48 passed, 0 failed. The suite preserved the evidence and LocalStorage snapshots. |
| Dashboard and viewport | Verified metrics, frame 492 at 8.200 seconds, keyboard slider updates and layouts at 1280, 390 and 320 CSS pixels. |
| Chat and consent | Verified chat commands, Clear Chat, rejection, explicit approval and persistence after reload through interactions in an isolated Edge profile. |
| Native WebMCP | Edge 158 with WebMCP enabled discovered all three tools and ran both read operations. Verified approval, rejection, blocked input, execution cancellation, cleanup and remount. |
| Compatibility | Verified fallback mode and exercised the legacy interaction callback with a test double. |
| Agent discovery | Both documents served as plain text. The production crawler policy allows the root, the two discovery files and the assets directory. |
| Production | The build, strict unused-code checks and production preview passed. |
| Lint | HW2 has no npm lint script. |
