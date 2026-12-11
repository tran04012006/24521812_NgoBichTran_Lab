# Code Contract

Homework 3 — Multi-Room Real-Time Chat. Checked against Part 2, the slide labeled 32. The headings below follow the source slide's two columns and use this project's file names and control states. [Assignment slide 32](https://docs.google.com/presentation/d/1Mcd58XAIfn_LqtmbMHqv44C_8YiYcnvTW3riHCHG4aA/edit#slide=id.h515a5c0bc93bbc8c_6_351)

| Express 5 token guard and room routing | CSS container query and accessibility |
| --- | --- |
| `server/middleware/verifyFirebaseToken.js` extracts a Firebase ID token from the Bearer header, verifies it with Firebase Admin, and populates `req.user` from verified claims. | `src/index.css` gives `.chat-app` an inline-size query container named `chat`. At `@container chat (max-width: 600px)` it switches to an in-flow drawer. |
| Missing or invalid tokens return 401 before chat REST writes and before private Pusher subscription authorization. The browser's transport connection is managed by Pusher, with signed authorization required for the private subscription. | `src/components/Chat.jsx` keeps the Rooms button's `aria-expanded` in sync with drawer visibility. `aria-controls` identifies `room-drawer`; collapsed room controls are removed from the tab order by CSS. |
| Community Appeal Hub uses `community-appeal`. Hen Ho Nhung Khong Yeu uses `hen-ho-nhung-khong-yeu`. Room-specific history, the insert pipeline and the private channel all use the selected room's identifier. | Controls meet the assignment's 44×44 CSS px target. Bubble contrast measured 14.39:1 incoming and 6.70:1 outgoing. The drawer supports Escape and restores focus to the toggle. |

## Additional implementation and verification requirements

| Requirement | Implementation and acceptance |
| --- | --- |
| Google authentication | Firebase Google sign-in owns browser authentication. `App.jsx` renders chat only for an authenticated user. Firebase manages session persistence. |
| API authorization | Firebase Admin verifies the bearer ID token for protected endpoints. Missing or invalid tokens return 401. |
| Room access | Authenticated users can access either predefined room. The room IDs are `community-appeal` and `hen-ho-nhung-khong-yeu`. Unknown IDs return 404. |
| Public health | `GET /api/health` returns 200 when MongoDB is connected and both streams are ready. An unavailable service returns 503. |
| Current user | `GET /api/auth/me` returns the verified UID, display name and email on success. |
| Room list and history | `GET /api/rooms` returns seeded rooms. `GET /api/rooms/:roomId/messages` returns up to 100 recent messages sorted chronologically. |
| Send message | `POST /api/rooms/:roomId/messages` returns 201 after persistence. The server trims text, validates a nonempty string of at most 2,000 characters and takes sender identity from verified claims. Invalid bodies return 400. Oversized JSON returns 413. |
| Data model | A room has a predefined string ID, name and description. A message has an ObjectId, immutable room ID, sender UID, name, text and generated creation timestamp. |
| Channel authorization | `POST /api/pusher/auth` requires Firebase authentication and authorizes only the two allowed `private-room-` channels. Malformed parameters return 400 and unknown channels return 403. |
| Stream scope | MongoDB runs one insert-only pipeline per room by matching `fullDocument.roomId`. Messages are stored before broadcast. |
| Broadcast event | `message:new` contains string `_id`, `roomId`, `senderUid`, `senderName`, `text` and ISO `createdAt`. |
| Socket ownership | One Pusher WebSocket per authenticated tab under uninterrupted connected conditions. Room changes update the subscription and remove old listeners. Sign-out disconnects. |
| Recovery and deduplication | The browser merges REST and Pusher data by MongoDB ID. After subscription, the latest stored history is synchronized. |
| Adaptive drawer | A named CSS container query keeps the sidebar above 600px and enables the drawer at or below 600px. `aria-expanded` reflects the state, `aria-controls` points to the drawer and Escape restores focus. |
| Accessibility | Minimum 44×44 CSS px target size, 4.5:1 bubble contrast, visible focus, named composer and a polite keyboard-scrollable log. Locally measured Lighthouse scores were 100/100. Hosted and spoken-screen-reader verification remain pending. |
| Deployment | Express serves Vite's compiled frontend on the platform-assigned port at `0.0.0.0`. Render provides the public HTTPS endpoint when configured. The server closes HTTP, streams and MongoDB during shutdown. |
| Private configuration | Atlas URI, Firebase Admin key and Pusher secret stay server-side. Git ignores `.env`, generated `dist`, and common service-account filenames. |
| Verification | A hosted run must show HTTPS, Google login, room-specific delivery, a single WebSocket across 21+ messages, sign-out cleanup, responsive behavior and a Lighthouse Accessibility score of at least 95. |
