# Homework 2 — Agentic WebMCP Evidence & Chat Copilot

Follow the [project rules](PROJECT_RULES.md). The roadmap calls for 15 meaningful commits.

## Roadmap

- [x] Task 1 — Project Setup
- [x] Task 2 — Prepare Evidence Data
- [x] Task 3 — Data Types and Validation Schemas
- [ ] Task 4 — Evidence Dashboard
- [ ] Task 5 — Chat Copilot Interface
- [ ] Task 6 — `queryEvidenceTelemetry`
- [ ] Task 7 — `compareBanTimeline`
- [ ] Task 8 — `draftCommunityAppeal`
- [ ] Task 9 — WebMCP Registration and Lifecycle
- [ ] Task 10 — Human-in-the-Loop Consent Gate
- [ ] Task 11 — Prompt-Injection Defense
- [ ] Task 12 — Agent Discovery and Crawler Policy
- [ ] Task 13 — Integration and Testing
- [ ] Task 14 — Two-Column Contract Specification
- [ ] Task 15 — Final Submission

## Task 1 — Project Setup

1. Set up Vite, TypeScript, React 19, and Zod in `Lab5/HW2`.
2. Add the minimal application entry point and page title.
3. Check that the development server runs and the production build passes.
4. Commit the setup in the existing lab repository.

## Task 2 — Prepare Evidence Data

1. Add simulated telemetry, server logs, 60 FPS handcam metadata, and a ban case under `src/data`.
2. Keep the evidence and player IDs consistent across the four files.
3. Import the fixtures into the application and show a summary labeled as simulated.
4. Verify the fixture relationships, timeline, and production build, then commit.

## Task 3 — Data Types and Validation Schemas

### Implementation

1. Define strict Zod schemas for the four evidence datasets and three WebMCP tool inputs.
2. Infer TypeScript types and generate JSON Schema input contracts from Zod.
3. Validate imported evidence and check that evidence and player IDs match across datasets.
4. Show validation status in the app and run seven input checks in development.
5. Verify the production build and commit the changes.

### Acceptance criteria

- All four datasets pass validation and have matching evidence and player IDs.
- All three tool input contracts reject unexpected properties.
- The appeal contract rejects invalid IDs, blank or oversized fields, and short content.
- All seven development checks pass and the production build succeeds.

Commit message

`feat: implement strict data and tool validation schemas`
