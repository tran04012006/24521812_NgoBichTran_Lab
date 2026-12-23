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

### Task 3 — Evidence Dashboard and Responsive Layout

#### 3.1. Case selection

- [x] Import the mock evidence dataset.
- [x] Implement selected case state using useState.
- [x] Display available case IDs.
- [x] Dynamically update evidence when switching cases.
- [x] Handle unavailable evidence cases.

#### 3.2. Telemetry dashboard

- [x] Display average FPS.
- [x] Display FPS stability percentage.
- [x] Display vertical weapon recoil.
- [x] Display client-server desynchronization.
- [x] Render telemetry cards dynamically.
- [x] Display correct measurement units.

#### 3.3. Server ban information

- [x] Display server ban reason.
- [x] Display official server ban timestamp.
- [x] Format timestamps consistently using UTC.

#### 3.4. Handcam evidence

- [x] Display handcam recording start time.
- [x] Display recording FPS.
- [x] Calculate recording duration.
- [x] Display total frame count.
- [x] Display event frame index.
- [x] Implement visual event frame indicator.

#### 3.5. Chat copilot panel

- [x] Create chat copilot container.
- [x] Display current case context.
- [x] Create message input placeholder.
- [x] Disable messaging until chat integration.

#### 3.6. Responsive layout

- [x] Implement CSS Grid layout.
- [x] Implement desktop layout.
- [x] Implement mobile layout.
- [x] Add keyboard focus indicators.
- [x] Prevent horizontal overflow.
- [x] Maintain readable typography and contrast.

#### 3.7. Verification

- [x] Verify CASE-001.
- [x] Verify CASE-002.
- [x] Verify CASE-003.
- [x] Verify case switching.
- [x] Verify mobile responsiveness.
- [x] Verify WebMCP fallback.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 3.8. Version control

- [x] Commit evidence dashboard implementation.

## Remaining tasks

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
