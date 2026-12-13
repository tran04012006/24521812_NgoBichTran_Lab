# Task 5 - Apply Patch Tool and Error Handling

## Objective

Implement an MCP tool that allows an AI agent to propose
and apply targeted source code modifications with human approval.

## Subtasks

- [x] Create the applyPatch tool.
- [x] Define Zod input and output schemas.
- [x] Validate requested file paths.
- [x] Implement targeted text replacement.
- [x] Validate that the original text exists.
- [x] Reject ambiguous replacements.
- [x] Implement patch preview.
- [x] Require developer approval before writing.
- [x] Reject stale patches.
- [x] Register the tool in the MCP server.
- [x] Handle expected runtime errors.
- [x] Test using MCP Inspector.
- [x] Commit the changes.

## Security Requirements

- Restrict modifications to PROJECT_ROOT.
- Prevent directory traversal.
- Reject unsupported files.
- Require human approval before modifying source files.
- Prevent reuse of consumed approvals.

## Acceptance Criteria

- applyPatch appears in MCP Inspector.
- A patch preview can be generated.
- Unapproved patches cannot modify files.
- Approved patches update the intended source code.
- Invalid requests return isError: true.
- The MCP server continues running after errors.
