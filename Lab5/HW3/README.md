# Homework 3 — Multi-Room Real-Time Chat

S3T Lab 5 take-home capstone. The app has two chat rooms, Community Appeal Hub (#JusticeForHimassTanVuu) and Hen Ho Nhung Khong Yeu.

## Links and status

- [GitHub repository](https://github.com/tran04012006/24521812_NgoBichTran_Lab)
- App directory in the repository: `Lab5/HW3`.
- [Narrated demo and accessibility evidence](https://drive.google.com/file/d/1L9opC-hSB4wkMzn_MBHGIXks7Hay77ju/view?usp=drivesdk)
- Public deployment: pending Render, Firebase, MongoDB Atlas, and Pusher configuration.
- The HW3 milestone commits include the locally verified implementation, documentation, and evidence.

## Architecture

React 19 and Vite render the interface. Firebase Google sign-in supplies an ID token to the same-origin Express 5 API. Firebase Admin verifies it before protected operations. Mongoose stores messages in MongoDB. A Change Stream per room forwards inserts to its private Pusher channel as `message:new`. The browser shares one Pusher client per authenticated session and merges stored and live messages by MongoDB document ID.

Both rooms are available to signed-in users. Their stored histories, broadcasts, and subscriptions are scoped to the selected room. History returns the latest 100 messages. MongoDB provides recovery through history synchronization after a reconnect.

## Setup

Use Node.js 22.12 or later and npm. From a new checkout:

```powershell
git clone https://github.com/tran04012006/24521812_NgoBichTran_Lab.git
cd 24521812_NgoBichTran_Lab/Lab5/HW3
npm ci
Copy-Item .env.example .env
```

Create the local environment file only when it is missing. Fill its existing fields using the same Firebase project and Pusher application on both sides.

| Variables | Use |
| --- | --- |
| `PORT` | Local Express port, default 5000. Render assigns its own port. |
| `MONGODB_URI` | Server connection string for the `homework3` database. |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Server-side Firebase Admin service account. Preserve PEM newlines. |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Public Firebase web application configuration. |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER` | Pusher server configuration. |
| `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER` | Public Pusher key and cluster matching the server configuration. |

Use a MongoDB Atlas deployment supporting Change Streams and authorize the backend network. Enable Google sign-in in Firebase, register the web app, and authorize `localhost` for local development. Create a Pusher Channels application with client events disabled. The local `.env` and service account JSON stay outside Git. Vite embeds `VITE_` values in the browser bundle.

### Development

Run `npm run server` and `npm run dev` in separate terminals. Open [localhost:5173](http://localhost:5173/). The Vite server proxies API requests to Express.

### Production

Run `npm run build` followed by `npm start`. Express serves the frontend and API together on [localhost:5000](http://localhost:5000/) with working service settings.

On Render, select a Node Web Service, branch `main`, root directory `Lab5/HW3`, build command `npm ci --include=dev && npm run build`, start command `npm start`, and health path `/api/health`. Set `NODE_ENV=production` and `NODE_VERSION` to `>=22.12.0 <23.0.0`. Enter the service settings in Render, authorize its outbound ranges in Atlas, and add its hostname to Firebase Authentication's authorized domains. Rebuild when a `VITE_` value changes.

## REST API

| Method and path | Access |
| --- | --- |
| `GET /api/health` | Public readiness data. |
| `GET /api/auth/me` | Verified Firebase Bearer token. |
| `GET /api/rooms` | Verified Firebase Bearer token. |
| `GET /api/rooms/:roomId/messages` | Verified Firebase Bearer token. |
| `POST /api/rooms/:roomId/messages` | Verified Firebase Bearer token. |
| `POST /api/pusher/auth` | Verified Firebase Bearer token. |

Sign in, select a room, type a message and press Enter or Send. At 600 CSS pixels or below the sidebar becomes a Rooms drawer.

## Verification

| Check | Local result |
| --- | --- |
| Desktop Lighthouse Accessibility | 100/100 on login and authenticated chat. |
| Mobile Lighthouse Accessibility | 100/100 on authenticated chat and the open drawer. |
| Touch targets and message contrast | At least 44×44 CSS px. Incoming 14.39:1 and outgoing 6.70:1. |
| Keyboard and accessibility tree | Drawer toggle and Escape, focus restoration, keyboard scrolling, named controls, polite message log, and reduced motion checked in Edge. |
| WebSocket lifecycle | One observed connection across 22 messages and six switches. Sign-out closed it. |
| Production-mode HTTP | Compiled assets served by Express, two-stream readiness, four HTTP 401 cases and a JSON 404. |

Lighthouse 13.8.0 and the WebSocket checks used controlled local services. [Evidence](evidence/) contains the captures. Hosted tests, live Narrator output, and full WCAG conformance remain unverified. See the [AI failure audit](AI_FAILURE_AUDIT.md), [code contract](CODE_CONTRACT.md), and [task plan](task_decomposition.md).
