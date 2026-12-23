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

### Task 6 — Implement queryEvidenceTelemetry WebMCP Tool

#### 6.1. Dependency setup

- [x] Install Zod 4.
- [x] Verify TypeScript compatibility.
- [x] Create tools directory.

#### 6.2. Input schema

- [x] Define case ID validation rules.
- [x] Define strict Zod input schema.
- [x] Require caseId property.
- [x] Reject additional properties.
- [x] Generate JSON input schema.
- [x] Infer TypeScript input type.

#### 6.3. Output schema

- [x] Define telemetry output schema.
- [x] Validate average FPS.
- [x] Validate FPS stability percentage.
- [x] Validate vertical recoil.
- [x] Validate desynchronization.
- [x] Define structured error schema.
- [x] Generate JSON output schema.
- [x] Infer TypeScript output type.

#### 6.4. WebMCP tool implementation

- [x] Define queryEvidenceTelemetry tool.
- [x] Provide descriptive tool metadata.
- [x] Set readOnlyHint to true.
- [x] Implement asynchronous execute function.
- [x] Validate incoming arguments.
- [x] Call shared telemetry service.
- [x] Validate service response.
- [x] Return structured execution results.
- [x] Prevent state mutations.

#### 6.5. Automatic registration

- [x] Import queryEvidenceTelemetryTool.
- [x] Add tool to centralized registry.
- [x] Register through useWebMCP.
- [x] Verify registration status.
- [x] Prevent duplicate registration.

#### 6.6. Verification

- [x] Test CASE-001.
- [x] Test CASE-002.
- [x] Test CASE-003.
- [x] Test unknown case ID.
- [x] Test missing case ID.
- [x] Test invalid input types.
- [x] Test unexpected properties.
- [x] Verify JSON Schema consistency.
- [x] Verify read-only behavior.
- [x] Verify browser fallback.
- [x] Verify production build.

#### 6.7. Version control

- [x] Commit queryEvidenceTelemetry implementation.

### Task 7 — Implement compareBanTimeline WebMCP Tool

#### 7.1. Input schema

- [x] Define case ID validation rules.
- [x] Create strict Zod input schema.
- [x] Require caseId property.
- [x] Reject unexpected properties.
- [x] Generate JSON input schema.
- [x] Infer TypeScript input type.

#### 7.2. Output schema

- [x] Define timeline response schema.
- [x] Validate server ban timestamp.
- [x] Validate handcam event timestamp.
- [x] Validate signed timestamp difference.
- [x] Validate signed frame difference.
- [x] Enforce 60 FPS recording.
- [x] Define structured error schema.
- [x] Generate JSON output schema.
- [x] Infer TypeScript output type.

#### 7.3. WebMCP tool implementation

- [x] Define compareBanTimeline tool.
- [x] Provide descriptive tool metadata.
- [x] Set readOnlyHint to true.
- [x] Implement asynchronous execute function.
- [x] Validate incoming arguments.
- [x] Call shared timeline analysis service.
- [x] Validate service response.
- [x] Return structured results.
- [x] Prevent state mutations.

#### 7.4. Timeline analysis integration

- [x] Retrieve official server ban timestamp.
- [x] Retrieve handcam recording metadata.
- [x] Calculate handcam event timestamp.
- [x] Calculate signed timestamp difference.
- [x] Calculate signed frame difference.
- [x] Preserve fractional frame differences.
- [x] Validate recording coverage.

#### 7.5. Error handling

- [x] Handle invalid arguments.
- [x] Handle unknown case IDs.
- [x] Handle invalid timestamps.
- [x] Handle invalid recording metadata.
- [x] Handle bans before recording.
- [x] Handle bans after recording.
- [x] Handle invalid output structure.

#### 7.6. Automatic registration

- [x] Import compareBanTimelineTool.
- [x] Add tool to centralized registry.
- [x] Register through useWebMCP.
- [x] Verify 2/2 tool registration.
- [x] Prevent duplicate registration.

#### 7.7. Verification

- [x] Test positive timestamp difference.
- [x] Test exact timestamp match.
- [x] Test negative frame difference.
- [x] Test insufficient recording coverage.
- [x] Test recording boundaries.
- [x] Test invalid input.
- [x] Verify JSON Schema consistency.
- [x] Verify read-only behavior.
- [x] Verify browser fallback.
- [x] Verify production build.

#### 7.8. Version control

- [x] Commit compareBanTimeline implementation.

### Task 8 — Shared Zod and JSON Schema Validation

#### 8.1. Centralized validation architecture

- [x] Create validation directory.
- [x] Create shared schemas module.
- [x] Create reusable validation utilities.
- [x] Centralize JSON Schema generation.
- [x] Remove duplicated validation logic.

#### 8.2. Shared case ID validation

- [x] Define reusable caseIdSchema.
- [x] Enforce CASE-XXX format.
- [x] Reject invalid case IDs.
- [x] Reject missing case IDs.
- [x] Reject additional properties.
- [x] Infer shared TypeScript input type.

#### 8.3. Telemetry schema

- [x] Centralize telemetry output schema.
- [x] Validate average FPS.
- [x] Validate FPS stability range.
- [x] Validate vertical recoil.
- [x] Validate desynchronization.
- [x] Define telemetry error codes.

#### 8.4. Timeline schema

- [x] Centralize timeline output schema.
- [x] Validate UTC timestamps.
- [x] Enforce millisecond precision.
- [x] Support signed timestamp differences.
- [x] Support fractional frame differences.
- [x] Enforce 60 FPS.
- [x] Define timeline error codes.

#### 8.5. Appeal input validation

- [x] Define strict appeal input schema.
- [x] Validate case ID.
- [x] Require appeal title.
- [x] Require appeal reason.
- [x] Reject empty strings.
- [x] Reject whitespace-only strings.
- [x] Enforce maximum title length.
- [x] Enforce maximum reason length.
- [x] Reject unauthorized properties.
- [x] Generate appeal JSON input schema.

#### 8.6. Structured validation errors

- [x] Implement reusable validateInput().
- [x] Return standardized INVALID_INPUT errors.
- [x] Return field-level validation issues.
- [x] Prevent invalid input from reaching services.
- [x] Handle invalid service responses.
- [x] Preserve existing business error codes.

#### 8.7. WebMCP tool refactoring

- [x] Implement shared readContract() helper.
- [x] Refactor queryEvidenceTelemetryTool.
- [x] Refactor compareBanTimelineTool.
- [x] Preserve tool names.
- [x] Preserve readOnlyHint annotations.
- [x] Preserve existing registration mechanism.

#### 8.8. Verification

- [x] Test valid inputs.
- [x] Test malformed inputs.
- [x] Test unexpected properties.
- [x] Test appeal length boundaries.
- [x] Test whitespace-only inputs.
- [x] Test invalid service output.
- [x] Verify JSON Schema consistency.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 8.9. Version control

- [x] Commit shared validation implementation.

### Task 9 — Human-in-the-Loop Consent

#### 9.1. Consent architecture

- [x] Create consent directory.
- [x] Implement reusable requestAppealConsent().
- [x] Integrate client.requestUserInteraction().
- [x] Reuse shared appeal validation.
- [x] Verify evidence case existence.
- [x] Define structured consent errors.

#### 9.2. React confirmation dialog

- [x] Create React appeal preview component.
- [x] Implement native HTML dialog.
- [x] Display selected case ID.
- [x] Display appeal title.
- [x] Display appeal reason.
- [x] Explain the requested state change.
- [x] Add explicit approval button.
- [x] Add cancellation button.
- [x] Support Escape-key cancellation.
- [x] Implement responsive styling.
- [x] Add accessible dialog labeling.

#### 9.3. Consent execution

- [x] Validate appeal arguments before interaction.
- [x] Create immutable appeal snapshot.
- [x] Request browser-mediated user interaction.
- [x] Wait for explicit approval.
- [x] Verify client confirmation result.
- [x] Return approved appeal data.
- [x] Reject approval without user interaction.

#### 9.4. Fail-closed behavior

- [x] Reject unavailable interaction APIs.
- [x] Reject invalid appeal inputs.
- [x] Reject unknown case IDs.
- [x] Reject cancelled requests.
- [x] Reject aborted operations.
- [x] Reject interaction failures.
- [x] Implement consent timeout.
- [x] Prevent concurrent consent dialogs.
- [x] Block programmatic approval clicks.

#### 9.5. Lifecycle management

- [x] Handle AbortSignal.
- [x] Handle page navigation.
- [x] Remove temporary dialog elements.
- [x] Unmount React dialog root.
- [x] Remove event listeners.
- [x] Clear timeout resources.
- [x] Release pending consent state.

#### 9.6. Zero silent mutations

- [x] Prevent automatic approval.
- [x] Prevent agent-supplied confirmation flags.
- [x] Prevent writes before consent.
- [x] Preserve approved appeal content.
- [x] Keep persistence outside consent module.

#### 9.7. Verification

- [x] Test explicit approval.
- [x] Test cancellation.
- [x] Test Escape-key cancellation.
- [x] Test missing interaction API.
- [x] Test rejected interaction.
- [x] Test invalid input.
- [x] Test unknown case ID.
- [x] Test concurrent consent requests.
- [x] Test programmatic approval.
- [x] Test timeout.
- [x] Test abort.
- [x] Verify no LocalStorage mutation.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 9.8. Version control

- [x] Commit human-in-the-loop consent mechanism.

### Task 10 — Implement draftCommunityAppeal WebMCP Tool

#### 10.1. Appeal data schema

- [x] Reuse shared appeal input schema.
- [x] Define strict appeal draft schema.
- [x] Validate unique UUID draft ID.
- [x] Validate UTC creation timestamp.
- [x] Enforce draft status.
- [x] Define structured success response.
- [x] Define structured error response.
- [x] Generate JSON output schema.
- [x] Infer TypeScript output type.

#### 10.2. WebMCP tool implementation

- [x] Define draftCommunityAppeal tool.
- [x] Provide agent-readable description.
- [x] Set readOnlyHint to false.
- [x] Set untrustedContentHint to true.
- [x] Implement asynchronous execution.
- [x] Accept WebMCP ToolClient.
- [x] Reuse strict input validation.

#### 10.3. Human-in-the-loop integration

- [x] Call requestAppealConsent().
- [x] Require client.requestUserInteraction().
- [x] Display appeal preview.
- [x] Wait for explicit approval.
- [x] Reject cancelled operations.
- [x] Reject unavailable interaction APIs.
- [x] Reject aborted operations.
- [x] Preserve approved appeal content.

#### 10.4. Draft creation

- [x] Generate unique UUID.
- [x] Generate UTC creation timestamp.
- [x] Assign draft status.
- [x] Construct draft from approved data.
- [x] Validate complete draft before persistence.
- [x] Prevent agent-controlled system properties.

#### 10.5. LocalStorage persistence

- [x] Define application storage prefix.
- [x] Store each draft using its unique ID.
- [x] Serialize approved draft using JSON.stringify().
- [x] Check existing draft identifiers.
- [x] Prevent accidental draft overwrites.
- [x] Preserve existing drafts.
- [x] Verify persistence after page reload.

#### 10.6. Error handling

- [x] Handle invalid input.
- [x] Handle unknown evidence cases.
- [x] Handle consent cancellation.
- [x] Handle consent timeout.
- [x] Handle unavailable UUID generation.
- [x] Handle identifier conflicts.
- [x] Handle invalid service output.
- [x] Handle LocalStorage failures.
- [x] Return structured execution errors.

#### 10.7. Automatic registration

- [x] Import draftCommunityAppealTool.
- [x] Add tool to centralized registry.
- [x] Register all three WebMCP tools.
- [x] Verify 3/3 registration.
- [x] Preserve lifecycle cleanup.

#### 10.8. Verification

- [x] Test successful draft creation.
- [x] Test cancellation without persistence.
- [x] Test invalid input without persistence.
- [x] Test unavailable consent API.
- [x] Test unique draft IDs.
- [x] Test approved snapshot integrity.
- [x] Test identifier collision.
- [x] Test storage failure.
- [x] Test persistence after reload.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 10.9. Version control

- [x] Commit draftCommunityAppeal implementation.

### Task 11 — Interactive Chat Copilot Interface

#### 11.1. Chat interface

- [x] Create ChatCopilot React component.
- [x] Replace existing chat placeholder.
- [x] Implement conversation history.
- [x] Display user messages.
- [x] Display copilot responses.
- [x] Implement message input.
- [x] Implement Send button.
- [x] Support Enter-key submission.
- [x] Implement automatic message scrolling.

#### 11.2. Suggested prompts

- [x] Add Show telemetry prompt.
- [x] Add Compare timeline prompt.
- [x] Add Draft appeal prompt.
- [x] Support combined evidence summaries.
- [x] Handle unsupported commands.

#### 11.3. Evidence context

- [x] Receive selected case ID from dashboard.
- [x] Display active case ID.
- [x] Reset conversation when switching cases.
- [x] Prevent cross-case evidence confusion.
- [x] Cancel pending operations on unmount.

#### 11.4. Telemetry integration

- [x] Execute queryEvidenceTelemetryTool.
- [x] Display average FPS.
- [x] Display FPS stability.
- [x] Display vertical recoil.
- [x] Display desynchronization.
- [x] Handle telemetry errors.

#### 11.5. Timeline integration

- [x] Execute compareBanTimelineTool.
- [x] Display timestamp difference.
- [x] Display frame difference.
- [x] Explain signed differences.
- [x] Handle insufficient recording coverage.

#### 11.6. Appeal drafting

- [x] Generate evidence-based appeal text.
- [x] Create editable appeal title.
- [x] Create editable appeal reason.
- [x] Implement Review draft button.
- [x] Implement Discard button.
- [x] Require explicit user confirmation.
- [x] Execute draftCommunityAppealTool.
- [x] Preserve edited content after cancellation.

#### 11.7. Saved drafts

- [x] Retrieve drafts from LocalStorage.
- [x] Validate stored draft content.
- [x] Filter drafts by selected case.
- [x] Sort drafts by creation time.
- [x] Display expandable draft details.
- [x] Handle malformed stored drafts.
- [x] Refresh saved draft list.

#### 11.8. Interaction feedback

- [x] Display loading indicators.
- [x] Prevent concurrent operations.
- [x] Display structured error codes.
- [x] Display successful save confirmation.
- [x] Implement accessible status messages.

#### 11.9. Responsive layout

- [x] Style chat message history.
- [x] Style suggested prompt buttons.
- [x] Style appeal editor.
- [x] Style saved draft viewer.
- [x] Support mobile layouts.
- [x] Prevent horizontal overflow.

#### 11.10. Verification

- [x] Test telemetry requests.
- [x] Test timeline requests.
- [x] Test case switching.
- [x] Test unsupported commands.
- [x] Test appeal editing.
- [x] Test approval and cancellation.
- [x] Test persistence after reload.
- [x] Test malformed stored drafts.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 11.11. Version control

- [x] Commit interactive chat copilot.

### Task 12 — Prompt Injection Defense and Input Sanitization

#### 12.1. Trusted instruction boundaries

- [x] Separate user commands from evidence content.
- [x] Prevent evidence text from triggering tool execution.
- [x] Prevent saved draft content from triggering commands.
- [x] Prevent tool responses from becoming instructions.
- [x] Define permitted chat commands.
- [x] Reject unsupported and compound commands.

#### 12.2. Input sanitization

- [x] Enforce chat input length limits.
- [x] Validate appeal title length.
- [x] Validate appeal reason length.
- [x] Reject empty and whitespace-only input.
- [x] Reject unsupported control characters.
- [x] Reject deceptive bidirectional formatting.
- [x] Reject HTML-like appeal input.
- [x] Preserve legitimate multiline appeal reasons.
- [x] Preserve Vietnamese appeal text.

#### 12.3. Untrusted evidence handling

- [x] Mark evidence tool outputs as untrusted content.
- [x] Validate evidence response structure.
- [x] Verify returned case ID matches requested case ID.
- [x] Prevent raw error messages from entering appeal drafts.
- [x] Use application-controlled coverage explanations.
- [x] Reject malformed service responses.

#### 12.4. Safe rendering

- [x] Render conversation content using React text.
- [x] Avoid dangerouslySetInnerHTML.
- [x] Avoid dynamic HTML interpretation.
- [x] Validate stored drafts before rendering.
- [x] Isolate external text direction.
- [x] Skip invalid LocalStorage records.

#### 12.5. Unauthorized tool execution prevention

- [x] Replace keyword-based execution with command allowlisting.
- [x] Prevent arbitrary tool selection.
- [x] Prevent agent-controlled method names.
- [x] Prevent chat messages from directly approving drafts.
- [x] Require explicit Review draft interaction.
- [x] Preserve human-in-the-loop consent.

#### 12.6. Zero silent mutations

- [x] Prevent persistence during draft generation.
- [x] Prevent persistence during evidence retrieval.
- [x] Prevent persistence after invalid input.
- [x] Preserve approved content snapshots.
- [x] Preserve fail-closed behavior.
- [x] Preserve cancellation and abort handling.

#### 12.7. Verification

- [x] Test unsupported command rejection.
- [x] Test compound command rejection.
- [x] Test invalid HTML-like input.
- [x] Test control character rejection.
- [x] Test cross-case response rejection.
- [x] Test unauthorized approval fields.
- [x] Test malformed stored drafts.
- [x] Test legitimate Vietnamese content.
- [x] Verify zero silent mutations.
- [x] Verify TypeScript compilation.
- [x] Verify production build.

#### 12.8. Version control

- [x] Commit prompt injection defense and input sanitization.

### Task 13 — Agent Discovery and Policy Directives

#### 13.1. Public directory setup

- [x] Create public directory.
- [x] Verify Vite static asset configuration.
- [x] Preserve public file names during production build.
- [x] Ensure public files are accessible from root URLs.

#### 13.2. AI agent discovery

- [x] Create public/llms.txt.
- [x] Define application name.
- [x] Describe application purpose.
- [x] Document available WebMCP tools.
- [x] Document read-only operations.
- [x] Document state-changing operations.
- [x] Document human consent requirements.
- [x] Document untrusted content boundaries.
- [x] Reference machine-readable tool directory.
- [x] Reference crawler policy.

#### 13.3. Crawler policy

- [x] Create public/robots.txt.
- [x] Define default crawler policy.
- [x] Apply default-deny permissions.
- [x] Allow public dashboard root.
- [x] Allow required production assets.
- [x] Allow agent discovery resources.
- [x] Restrict unspecified application paths.
- [x] Restrict source and internal paths.

#### 13.4. Machine-readable tool documentation

- [x] Create public/webmcp-tools.json.
- [x] Document queryEvidenceTelemetry.
- [x] Document compareBanTimeline.
- [x] Document draftCommunityAppeal.
- [x] Document required input properties.
- [x] Document readOnlyHint annotations.
- [x] Document untrustedContentHint annotations.
- [x] Document output properties.
- [x] Provide example inputs.
- [x] Document consent and persistence requirements.

#### 13.5. Production verification

- [x] Create automated discovery verification script.
- [x] Verify llms.txt exists in dist.
- [x] Verify robots.txt exists in dist.
- [x] Verify webmcp-tools.json exists in dist.
- [x] Verify production files match source files.
- [x] Verify HTTP 200 responses.
- [x] Verify response content types.
- [x] Verify all three tool names.
- [x] Verify tool annotations.
- [x] Verify discovery links.
- [x] Verify production build.

#### 13.6. Version control

- [x] Commit agent discovery and crawler policies.

## Remaining tasks

- [ ] 14. Integration and acceptance tests
- [ ] 15. Deployment, README and two-column code contract
