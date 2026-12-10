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
- [ ] Task 6: queryEvidenceTelemetry Tool
- [ ] Task 7: compareBanTimeline Tool
- [ ] Task 8: draftCommunityAppeal Tool
- [ ] Task 9: WebMCP Registration and Lifecycle
- [ ] Task 10: Human-in-the-Loop Consent Gate
- [ ] Task 11: Prompt-Injection Defense
- [ ] Task 12: Agent Discovery and Crawler Policy
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 5 — Chat Copilot Interface

#### Objective

Implement a human-facing chat interface using React 19
and shared evidence analysis functions.

#### Implementation Steps

1. Define chat message types.
2. Implement rule-based command matching.
3. Generate telemetry analysis responses.
4. Generate ban timeline comparison responses.
5. Generate community appeal previews.
6. Implement the chat interface.
7. Integrate the chat with the evidence dashboard.
8. Verify the application and commit the changes.

#### Acceptance Criteria

- Users can send text messages.
- Chat messages are displayed correctly.
- Telemetry requests return calculated evidence metrics.
- Timeline requests return timestamp comparisons.
- Appeal requests return draft previews.
- Appeal previews do not modify application state.
- Unsupported commands return helpful instructions.
- No external AI API is required.
- The production build succeeds.

#### Git Commit

feat: implement chat copilot interface
