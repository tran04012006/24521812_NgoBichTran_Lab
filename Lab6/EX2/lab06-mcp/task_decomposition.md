# Task 2 - Environment Configuration

## Objective

Configure environment variables and install dependencies
for authentication, database access, media storage and AI.

## Subtasks

- [x] Install frontend dependencies.
- [x] Install backend dependencies.
- [x] Install MCP server dependencies.
- [x] Install AI agent dependencies.
- [x] Configure frontend environment variables.
- [x] Configure backend environment variables.
- [x] Configure MCP server environment variables.
- [x] Configure AI agent environment variables.
- [x] Create environment example files.
- [x] Connect React to the configured backend URL.
- [x] Verify environment files are ignored by Git.
- [x] Commit the changes.

## Security Requirements

- Keep Cloudinary API secrets on the backend.
- Keep Firebase Admin credentials on the backend.
- Keep MongoDB credentials on the backend.
- Keep Gemini API keys in the agent workspace.
- Never commit real environment files.

## Acceptance Criteria

- React reads its API URL from environment variables.
- Express reads its port and client origin from environment variables.
- Environment templates are available.
- Private credentials are excluded from Git.
- Frontend and backend communicate successfully.
