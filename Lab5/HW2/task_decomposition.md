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
- [ ] Task 13: Integration and Testing
- [ ] Task 14: Two-Column Contract Specification
- [ ] Task 15: Final Submission

## Current Task

### Task 12 — Agent Discovery and Crawler Policy

#### Objective

Provide agent-readable application documentation
and define crawler access policies.

#### Implementation Steps

1. Create public/llms.txt.
2. Document all three WebMCP tools.
3. Describe tool input parameters and permissions.
4. Document human consent and security restrictions.
5. Create public/robots.txt.
6. Define crawler access permissions.
7. Verify that both files are publicly accessible.
8. Verify that both files appear in the production build.
9. Commit the changes.

#### Acceptance Criteria

- llms.txt is accessible at /llms.txt.
- robots.txt is accessible at /robots.txt.
- All three WebMCP tools are documented.
- Read-only and write permissions are clearly distinguished.
- Human consent requirements are documented.
- Simulated evidence is clearly identified.
- Crawler access policies are defined.
- Both files are included in the production build.
- Existing application functionality remains unchanged.

#### Git Commit

feat: implement agent discovery and crawler policies
