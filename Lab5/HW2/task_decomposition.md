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
- [ ] Task 12: Agent Discovery and Crawler Policy
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 11 — Prompt-Injection Defense

#### Objective

Protect Chat Copilot and WebMCP tools against
malicious instructions, unsafe input and
unauthorized write operations.

#### Implementation Steps

1. Create shared input security utilities.
2. Normalize and sanitize untrusted text.
3. Detect common prompt-injection patterns.
4. Implement an explicit command allowlist.
5. Protect direct appeal tool execution.
6. Preserve strict Zod input validation.
7. Preserve mandatory human consent.
8. Verify safe React text rendering.
9. Test malicious and legitimate inputs.
10. Verify production build and lint.
11. Commit the changes.

#### Acceptance Criteria

- Unsupported commands cannot execute tools.
- Common prompt-injection attempts are rejected.
- Unsafe appeal content is rejected or sanitized.
- Unexpected tool properties are rejected.
- Invalid requests do not open the consent modal.
- Agent messages cannot bypass human consent.
- Untrusted text is never executed as code.
- Legitimate commands remain functional.
- The production build succeeds.

#### Git Commit

security: implement prompt injection defense
