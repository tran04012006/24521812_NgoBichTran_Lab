# Task 4 - MCP File Inspection Tools

## Objective

Implement MCP tools that allow an AI agent to inspect
frontend source files safely.

## Subtasks

- [x] Create the tools directory.
- [x] Create shared file access utilities.
- [x] Implement the listFiles tool.
- [x] Implement the readFile tool.
- [x] Define Zod input schemas.
- [x] Define Zod output schemas.
- [x] Register tools using server.registerTool().
- [x] Restrict access to the frontend source directory.
- [x] Prevent directory traversal.
- [x] Handle expected file errors.
- [x] Test tools through MCP Inspector.
- [x] Commit the changes.

## Security Requirements

- Restrict file access to PROJECT_ROOT.
- Reject absolute paths.
- Reject directory traversal.
- Exclude symbolic links and hidden files.
- Exclude environment files and credentials.
- Permit supported source file extensions only.

## Acceptance Criteria

- listFiles returns available frontend source files.
- readFile returns the requested source code.
- Both tools expose input and output schemas.
- Tools return structuredContent.
- Invalid requests return isError: true.
- Expected file errors do not terminate the MCP server.
