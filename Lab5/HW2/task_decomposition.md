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
- [ ] Task 8: draftCommunityAppeal Tool
- [ ] Task 9: WebMCP Registration and Lifecycle
- [ ] Task 10: Human-in-the-Loop Consent Gate
- [ ] Task 11: Prompt-Injection Defense
- [ ] Task 12: Agent Discovery and Crawler Policy
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 7 — compareBanTimeline Tool

#### Objective

Implement a read-only WebMCP tool that compares
official server ban timestamps against 60 FPS
handcam POV evidence.

#### Implementation Steps

1. Define the timeline comparison tool contract.
2. Validate incoming requests using Zod.
3. Verify that the requested evidence exists.
4. Reuse shared timeline comparison functions.
5. Return structured comparison results.
6. Include handcam frame numbers and timestamp differences.
7. Integrate the tool with Chat Copilot.
8. Test valid and invalid requests.
9. Verify the production build.
10. Commit the changes.

#### Acceptance Criteria

- Valid evidence IDs return timeline comparisons.
- Invalid inputs are rejected.
- Unknown evidence IDs are rejected.
- Unexpected input properties are rejected.
- Handcam FPS and frame numbers are returned.
- Timestamp differences are calculated correctly.
- The tool does not modify application state.
- Chat Copilot uses the shared timeline tool.
- The tool definition includes a JSON input schema.
- The production build succeeds.

#### Git Commit

feat: implement read-only ban timeline comparison tool
