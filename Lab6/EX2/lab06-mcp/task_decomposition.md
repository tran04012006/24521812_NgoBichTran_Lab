# Task 3 - MCP Server Initialization and stdio Transport

## Objective

Initialize a custom MCP server using the modern MCP SDK v2
and establish communication through standard input/output.

## Subtasks

- [x] Verify MCP SDK v2 dependencies.
- [x] Configure MCP environment variables.
- [x] Create the MCP server factory.
- [x] Implement stdio transport.
- [x] Configure server startup scripts.
- [x] Redirect diagnostic messages to stderr.
- [x] Connect through MCP Inspector.
- [x] Verify server initialization.
- [x] Commit the changes.

## Technologies

- Node.js
- MCP SDK v2
- Zod v4
- dotenv
- MCP Inspector

## Acceptance Criteria

- MCP server starts successfully.
- MCP Inspector connects successfully.
- Server metadata is available.
- stdout contains only MCP protocol messages.
- Diagnostic messages are written to stderr.
- The server can be extended with additional tools.
