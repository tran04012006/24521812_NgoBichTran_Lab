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
- [ ] Task 9: WebMCP Registration and Lifecycle
- [ ] Task 10: Human-in-the-Loop Consent Gate
- [ ] Task 11: Prompt-Injection Defense
- [ ] Task 12: Agent Discovery and Crawler Policy
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 8 — draftCommunityAppeal Tool

#### Objective

Implement a protected write-capable WebMCP tool
for creating community appeal drafts.

#### Implementation Steps

1. Define the community appeal tool contract.
2. Validate input using the strict Zod schema.
3. Verify that the requested ban case exists.
4. Implement local appeal storage.
5. Request explicit user consent before saving.
6. Save the appeal only after approval.
7. Integrate the tool with Chat Copilot.
8. Test invalid inputs and rejected consent.
9. Verify production build and lint.
10. Commit the changes.

#### Acceptance Criteria

- Valid inputs pass strict schema validation.
- Invalid inputs are rejected.
- Unknown case IDs are rejected.
- Unexpected properties are rejected.
- Users can review the appeal before saving.
- Rejected consent causes no state changes.
- Approved consent creates an appeal draft.
- Appeals are stored locally.
- No appeal is submitted to an external service.
- The production build succeeds.

#### Git Commit

feat: implement protected community appeal drafting tool
