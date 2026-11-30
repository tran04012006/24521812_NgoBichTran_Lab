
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

## Task 6 — Real-time Messaging Frontend

- Implement message input and send button.
- Send Firebase ID token with API requests.
- Receive messages through useRealtimeRoom.
- Render messages using stable document IDs.

## Task 7 — MongoDB Schema Normalization

- Connect MongoDB.
- Implement Message schema.
- Validate required message fields.
- Enable timestamps.

## Task 8 — Firebase Token Verification

- Configure Firebase Admin SDK.
- Implement verifyToken middleware.
- Return HTTP 401 for invalid tokens.
- Obtain sender identity from verified token.

## Task 9 — MongoDB Change Streams

- Implement message API.
- Watch MongoDB insert operations.
- Broadcast new messages through Pusher.
- Avoid duplicate broadcasts.

## Task 10 — Atomic Petition Counter

- Implement Reel schema.
- Implement PATCH /api/v2/reels/:id/endorse.
- Use MongoDB $inc operator.
- Test 100 concurrent endorsement requests.

## Task 11 — Reels Integration

- Reuse Sprint 1 video reels.
- Implement automatic playback and pause.
- Connect endorsement button to backend.
- Verify rapid scrolling.

## Task 12 — Final Verification

- Test authentication.
- Test real-time messaging.
- Test WebSocket cleanup.
- Test atomic counter.
- Test video playback lifecycle.
- Verify production build.
- Complete README.md.
- Ensure more than 10 Git commits.
