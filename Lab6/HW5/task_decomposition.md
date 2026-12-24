# Task 2: Playwright Accessibility Audit

## Objective
Implement an MCP tool named audit_wcag_route that
uses Playwright to inspect a webpage's accessibility tree.

## Steps

### 1. Install Playwright
- Add Playwright dependency.
- Install Chromium browser.

### 2. Implement browser auditing
- Launch Chromium in headless mode.
- Navigate to the supplied URL.
- Capture the accessibility tree using ariaSnapshot().
- Close the browser after auditing.

### 3. Implement accessibility analysis
- Parse accessibility tree snapshots.
- Detect unnamed buttons.
- Detect unnamed links.
- Detect unnamed form controls.
- Detect images without alternative text.
- Detect skipped heading levels.

### 4. Register MCP tool
- Register audit_wcag_route.
- Accept a URL as input.
- Set readOnlyHint to true.
- Set destructiveHint to false.
- Allow autonomous execution.

### 5. Verify
- Run the MCP server.
- Test with a normal webpage.
- Test with a webpage containing accessibility problems.
- Confirm the browser closes after execution.

## Acceptance Criteria
- Playwright launches Chromium.
- Website navigation works.
- Accessibility snapshot is captured.
- Accessibility violations are returned.
- Results include violation count and snapshot.
- No website or project files are modified.
