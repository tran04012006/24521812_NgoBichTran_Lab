# Task 3: Approval-Protected Accessibility Patching

## Objective
Implement an MCP tool named propose_a11y_patch that
proposes and applies accessibility fixes to project files
only after explicit user approval.

## Steps

### 1. Implement patch proposal
- Accept a relative file path.
- Accept the original source code to replace.
- Accept the proposed replacement.
- Validate the target file.
- Preview the proposed changes without modifying files.

### 2. Implement approval protection
- Require explicit approval before applying changes.
- Register tool metadata with toolApproval: user-approval.
- Set readOnlyHint to false.
- Set destructiveHint to true.
- Block application when approval is missing.

### 3. Implement safe file modification
- Restrict modifications to supported source files.
- Reject absolute paths and path traversal.
- Reject symbolic links.
- Ensure the original code exists exactly once.
- Modify only the requested file.

### 4. Register MCP tool
- Register propose_a11y_patch.
- Preserve scan_env_secrets.
- Preserve audit_wcag_route.
- Return structured patch results.

### 5. Verify
- Test proposal without approval.
- Verify files remain unchanged.
- Test application with explicit approval.
- Verify modified source code.
- Test invalid paths and unmatched code.

## Acceptance Criteria
- Tool is registered.
- Approval metadata is present.
- Autonomous patch application is blocked by the
  approval contract.
- Proposed patches do not modify files.
- Approved patches modify only the intended file.
- Invalid paths are rejected.
- All three MCP tools work.
