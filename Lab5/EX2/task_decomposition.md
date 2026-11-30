
## Task 1 — Project Initialization

- [ ] Create Sprint 2 project directory.
- [ ] Initialize React 19 frontend.
- [ ] Create README.md.
- [ ] Verify frontend runs successfully.
- [ ] Commit changes.
## Task 2 — Backend Initialization

- [ ] Initialize Express 5.
- [ ] Install Mongoose 8.
- [ ] Configure environment variables.
- [ ] Verify backend runs successfully.
# Task 3 — Firebase Modular Authentication

- Use Firebase v10 or higher.
- Use Firebase Modular SDK.
- Configure Firebase through environment variables.
- Implement Google Sign-In using signInWithPopup.
- Track the current authenticated user.
- Allow users to sign out.
- Do not expose private credentials.
# Task 4 — Pusher Configuration
- Install pusher-js on the frontend.
- Install pusher on the backend.
- Remove hardcoded Pusher credentials.
- Use import.meta.env on the frontend.
- Use process.env on the backend.
- Keep PUSHER_SECRET on the backend only.

# Task 5 — WebSocket Lifecycle and Leak Prevention
- Use React 19.
- Use the existing pusher-js dependency.
- Load Pusher configuration from environment variables.
- Subscribe to room-${roomId}.
- Listen for chat-message events.
- Use roomId as the effect dependency.
- Remove event listeners during cleanup.
- Unsubscribe from the previous room.
- Disconnect the previous Pusher client.