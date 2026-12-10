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

### Task 6 — queryEvidenceTelemetry Tool

#### Objective

Implement a read-only WebMCP tool for retrieving FPS
stability, vertical weapon recoil and desync metrics.

#### Implementation Steps

1. Create the tools directory.
2. Define the telemetry tool contract.
3. Validate incoming requests using Zod.
4. Verify that the requested evidence exists.
5. Reuse shared telemetry calculation functions.
6. Return structured telemetry results.
7. Integrate the tool with Chat Copilot.
8. Test valid and invalid requests.
9. Verify the production build.
10. Commit the changes.

#### Acceptance Criteria

- Valid evidence IDs return telemetry metrics.
- Invalid inputs are rejected.
- Unknown evidence IDs are rejected.
- Unexpected input properties are rejected.
- The tool does not modify application state.
- Chat Copilot uses the shared telemetry tool.
- The tool definition includes a JSON input schema.
- The production build succeeds.

#### Git Commit

feat: implement read-only telemetry query tool
