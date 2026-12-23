# Task 1: Environment Secret Scanner

## Objective
Implement an MCP tool named `scan_env_secrets` that
detects potentially leaked credentials in project files.

## Steps

### 1. Initialize the MCP server
- Set up Node.js and TypeScript.
- Install the MCP SDK and Zod.
- Create an MCP server using stdio transport.

### 2. Implement the secret scanner
- Scan .env files.
- Scan configuration directories.
- Scan source code directories.
- Use static regular expressions.
- Detect common API keys, passwords and tokens.
- Ignore dependencies and generated files.

### 3. Protect sensitive information
- Never modify scanned files.
- Never return actual secret values.
- Redact detected credentials.
- Return file paths, line numbers and rule names.

### 4. Register the MCP tool
- Register scan_env_secrets.
- Set readOnlyHint to true.
- Set destructiveHint to false.
- Allow autonomous execution.

### 5. Verify the implementation
- Build the TypeScript project.
- Test with mock credential files.
- Verify that normal files do not trigger findings.
- Verify that source files remain unchanged.

## Acceptance Criteria
- MCP server starts successfully.
- scan_env_secrets is registered.
- Environment files are scanned.
- Configuration and source directories are scanned.
- Credentials are detected using regex.
- Secret values are redacted.
- No files are modified.
