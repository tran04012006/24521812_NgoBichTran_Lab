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

### Task 4 — Shared Evidence Analysis Services

#### 4.1. Shared service architecture

- [x] Create services directory.
- [x] Create evidence service module.
- [x] Separate business logic from React components.
- [x] Define reusable service result type.
- [x] Define structured error codes and messages.

#### 4.2. Evidence retrieval

- [x] Validate case ID format.
- [x] Retrieve evidence using case ID.
- [x] Handle unknown case IDs.
- [x] Return structured success and failure results.

#### 4.3. Telemetry analysis

- [x] Implement queryEvidenceTelemetry().
- [x] Retrieve average FPS.
- [x] Retrieve FPS stability percentage.
- [x] Retrieve vertical weapon recoil.
- [x] Retrieve desynchronization metrics.
- [x] Validate telemetry values.
- [x] Prevent modification of original evidence.

#### 4.4. Timeline analysis

- [x] Define Timeline interface.
- [x] Implement compareBanTimeline().
- [x] Parse UTC timestamps.
- [x] Calculate handcam event timestamp.
- [x] Calculate signed timestamp difference.
- [x] Calculate signed frame difference.
- [x] Preserve fractional frame differences.

#### 4.5. Recording coverage validation

- [x] Validate recording FPS.
- [x] Validate recording frame count.
- [x] Validate event frame index.
- [x] Detect invalid timestamps.
- [x] Detect bans before recording starts.
- [x] Detect bans after recording ends.
- [x] Handle recording boundaries correctly.

#### 4.6. Dashboard integration

- [x] Retrieve telemetry through shared service.
- [x] Retrieve timeline through shared service.
- [x] Display timestamp difference.
- [x] Display frame difference.
- [x] Display handcam event timestamp.
- [x] Display structured error messages.

#### 4.7. Verification

- [x] Test successful telemetry retrieval.
- [x] Test exact timestamp match.
- [x] Test positive timestamp difference.
- [x] Test negative frame difference.
- [x] Test insufficient recording coverage.
- [x] Test invalid case ID.
- [x] Test unknown case ID.
- [x] Test invalid recording metadata.
- [x] Test invalid timestamps.
- [x] Verify production build.

#### 4.8. Version control

- [x] Commit shared evidence analysis services.

### Task 5 — WebMCP Compatibility Layer and Lifecycle Management

#### 5.1. TypeScript interfaces

- [x] Define JSON Schema type.
- [x] Define ToolClient interface.
- [x] Define WebMCP Tool interface.
- [x] Define ToolManager descriptor type.
- [x] Define WebMCP host interface.
- [x] Support asynchronous tool execution.
- [x] Support readOnlyHint annotations.
- [x] Support optional user interaction requests.

#### 5.2. Browser feature detection

- [x] Detect window.toolManager.
- [x] Detect document.modelContext.
- [x] Detect navigator.modelContext.
- [x] Verify registerTool availability.
- [x] Handle inaccessible browser APIs.
- [x] Handle unsupported browsers.

#### 5.3. Compatibility layer

- [x] Support modern ToolManager descriptors.
- [x] Support earlier ModelContext descriptors.
- [x] Support synchronous registration.
- [x] Support asynchronous registration.
- [x] Support AbortController cleanup.
- [x] Support legacy unregisterTool cleanup.

#### 5.4. React lifecycle management

- [x] Create useWebMCP custom hook.
- [x] Register tools inside useEffect.
- [x] Maintain stable tool definitions.
- [x] Track successfully registered tools.
- [x] Clean up tools on unmount.
- [x] Prevent registration after unmount.
- [x] Handle React StrictMode.

#### 5.5. Duplicate registration prevention

- [x] Track tool names using Set.
- [x] Skip duplicate tool names.
- [x] Avoid registration on case switching.
- [x] Prevent cleanup of failed registrations.
- [x] Handle pending asynchronous registrations.

#### 5.6. Error handling and fallback

- [x] Handle registration failures.
- [x] Handle cleanup failures.
- [x] Preserve manual dashboard functionality.
- [x] Display WebMCP availability.
- [x] Display successful registration count.

#### 5.7. Verification

- [x] Test modern ToolManager.
- [x] Test document.modelContext.
- [x] Test navigator.modelContext.
- [x] Test unsupported browser.
- [x] Test duplicate tool definitions.
- [x] Test component unmount.
- [x] Test asynchronous registration cleanup.
- [x] Test registration failure.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 5.8. Version control

- [x] Commit WebMCP compatibility layer.

## Remaining tasks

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
