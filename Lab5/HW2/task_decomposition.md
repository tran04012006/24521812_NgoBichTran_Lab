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
- [ ] Task 11: Prompt-Injection Defense
- [ ] Task 12: Agent Discovery and Crawler Policy
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 10 — Human-in-the-Loop Consent Gate

#### Objective

Implement asynchronous human authorization for all
community appeal write operations.

#### Implementation Steps

1. Implement a centralized consent manager.
2. Create a React consent review modal.
3. Display the exact appeal title and content.
4. Convert the appeal tool to asynchronous execution.
5. Integrate WebMCP user interaction where available.
6. Support AbortSignal execution cancellation.
7. Prevent concurrent consent requests.
8. Update Chat Copilot for asynchronous responses.
9. Integrate the consent modal into App.
10. Verify approval, rejection and cancellation.
11. Verify production build and lint.
12. Commit the changes.

#### Acceptance Criteria

- All appeal writes require explicit human consent.
- Users can review the exact data before approving.
- Rejected requests do not modify stored appeals.
- Cancelled requests do not modify stored appeals.
- Concurrent requests cannot overwrite pending consent.
- Approval is specific to one appeal request.
- Browser agents cannot authorize writes through input fields.
- Human and agent interfaces share the consent mechanism.
- Unsupported browsers retain the human interface.
- The production build succeeds.

#### Git Commit

feat: implement asynchronous human-in-the-loop consent gate
