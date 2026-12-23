# Task Decomposition

## Task 1 — Project initialization and WebMCP feature detection

- [x] Set up React 19, Vite and strict TypeScript.
- [x] Create the entry point and responsive evidence and chat placeholders.
- [x] Detect callable registerTool on window, document and navigator APIs in order.
- [x] Display the detected API or manual review status.
- [x] Install dependencies, run the dev server and verify rendering.
- [x] Check detection, fallback behavior and the production build.

### Task 2 — TypeScript Data Models and Mock Evidence Dataset

#### 2.1. TypeScript data models

- [x] Define CaseId type.
- [x] Define Telemetry interface.
- [x] Define BanLog interface.
- [x] Define Handcam interface.
- [x] Define EvidenceCase interface.
- [x] Define AppealInput interface.
- [x] Define AppealDraft interface.

#### 2.2. Mock evidence dataset

- [x] Create mock evidence dataset.
- [x] Add FPS stability metrics.
- [x] Add vertical weapon recoil metrics.
- [x] Add desynchronization metrics.
- [x] Add official server ban timestamps.
- [x] Add 60 FPS handcam recording metadata.
- [x] Create three different testing scenarios.

#### 2.3. Data access

- [x] Export evidence dataset.
- [x] Implement findEvidenceCase().
- [x] Handle unknown case IDs.
- [x] Apply TypeScript compile-time type checking.
- [x] Protect mock data with readonly typing.

#### 2.4. Verification

- [x] Verify unique case IDs.
- [x] Verify telemetry values.
- [x] Verify recording frame boundaries.
- [x] Verify timestamp consistency.
- [x] Verify unknown case handling.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 2.5. Version control

- [x] Commit data models and mock evidence dataset.

## Remaining tasks

- [ ] 3. Evidence dashboard
- [ ] 4. Shared evidence analysis services
- [ ] 5. WebMCP registration and cleanup
- [ ] 6. queryEvidenceTelemetry
- [ ] 7. compareBanTimeline
- [ ] 8. Zod and JSON Schema validation
- [ ] 9. Human consent dialog
- [ ] 10. draftCommunityAppeal
- [ ] 11. Chat copilot
- [ ] 12. Prompt injection defense and input sanitization
- [ ] 13. Agent discovery and crawler policies
- [ ] 14. Integration and acceptance tests
- [ ] 15. Deployment, README and two-column code contract
