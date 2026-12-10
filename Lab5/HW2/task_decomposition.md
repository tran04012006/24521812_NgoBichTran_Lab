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
- [ ] Task 10: Human-in-the-Loop Consent Gate
- [ ] Task 11: Prompt-Injection Defense
- [ ] Task 12: Agent Discovery and Crawler Policy
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 9 — WebMCP Registration and Lifecycle

#### Objective

Register all three mandatory tools through the
WebMCP browser API and manage their React lifecycle.

#### Implementation Steps

1. Define WebMCP compatibility types.
2. Detect native WebMCP browser support.
3. Create a shared tool registry.
4. Adapt tool execution results to the browser API.
5. Implement registration using a React effect.
6. Implement cleanup using AbortController.
7. Support legacy unregisterTool where available.
8. Prevent duplicate registrations.
9. Implement unsupported-browser fallback.
10. Display WebMCP registration status.
11. Verify registration and cleanup.
12. Verify production build and lint.
13. Commit the changes.

#### Acceptance Criteria

- All three tools can be registered in supported browsers.
- Tools expose names, descriptions and JSON input schemas.
- Read-only tools do not modify application state.
- Appeal creation still requires user consent.
- React StrictMode does not leave duplicate registrations.
- Tools are cleaned up when the component unmounts.
- Unsupported browsers retain the human interface.
- Registration errors are handled gracefully.
- The production build succeeds.

#### Git Commit

feat: integrate WebMCP registration and lifecycle
