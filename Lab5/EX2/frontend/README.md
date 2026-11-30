# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
---------
# Lab 5 — Exercise 2: Real-Time Chat

A room-based chat app built with React 19, Firebase Authentication, Express 5, MongoDB, and Pusher Channels. Users sign in with Google, choose a room, and send messages that appear live for other signed-in users in that room.

## How it works

1. Firebase signs the user in with Google. The frontend includes a Firebase ID token in API requests.
2. Express verifies the token and gets the sender’s identity from it before saving each message to MongoDB.
3. A MongoDB Change Stream listens for inserts and publishes each new message to its private Pusher channel.
4. The frontend loads up to 100 recent messages for the selected room and merges incoming events by message ID. When the user switches rooms or signs out, it removes the old event listeners and disconnects the previous Pusher client.

## Requirements

- Node.js 24 and npm
- A Firebase project with a registered web app and Google sign-in enabled
- A Pusher Channels app
- MongoDB Atlas or a MongoDB deployment that supports Change Streams, such as a replica set

## Setup

Open two terminals from `Lab5/EX2`.

### Backend

```powershell
cd backend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Fill in `backend/.env`:

| Variable | Value |
| --- | --- |
| `PORT` | `5000` |
| `CLIENT_URL` | `http://localhost:5173` |
| `MONGODB_URI` | Your MongoDB connection string, including the database name |
| `FIREBASE_PROJECT_ID` | Firebase service account `project_id` |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account `client_email` |
| `FIREBASE_PRIVATE_KEY` | Firebase service account `private_key`, quoted with `\n` line breaks |
| `PUSHER_APP_ID` | Pusher Channels app ID |
| `PUSHER_KEY` | Pusher Channels app key |
| `PUSHER_SECRET` | Pusher Channels app secret |
| `PUSHER_CLUSTER` | Pusher Channels cluster, for example `ap1` |

Start the backend:

```powershell
npm run dev
```

Open [http://localhost:5000/api/health](http://localhost:5000/api/health) and confirm it returns `"status": "ok"`.

### Frontend

```powershell
cd frontend
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Fill in `frontend/.env`:

| Variable | Value |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web app `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web app `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase web app `projectId`, matching the backend project |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase web app `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web app `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | Firebase web app `appId` |
| `VITE_PUSHER_KEY` | Same value as backend `PUSHER_KEY` |
| `VITE_PUSHER_CLUSTER` | Same value as backend `PUSHER_CLUSTER` |
| `VITE_API_URL` | `http://localhost:5000/api/v2` |

Keep `.env` files out of Git. Store the Firebase private key, MongoDB credentials, and Pusher secret in the backend only.

Start the frontend and open [http://localhost:5173](http://localhost:5173):

```powershell
npm run dev
```

## API

Message endpoints require an `Authorization: Bearer <Firebase ID token>` header. Requests with a missing or invalid token receive HTTP `401`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check whether the backend is running |
| `GET` | `/api/v2/messages?roomId=1` | Load the latest 100 messages in a room |
| `POST` | `/api/v2/messages` | Save a message from a JSON body containing `roomId` and `text` |
| `POST` | `/api/v2/messages/authorize` | Authorize a Pusher subscription using `socketId` and `channelName` |

Room IDs are strings: `"1"`, `"2"`, and `"3"`. Message text must contain 1–1,000 characters after trimming.

## Verification

1. Sign in with Google and open Room 1 in two browser tabs.
2. Send a message from the first tab. Confirm it appears once in each tab.
3. Refresh the second tab and confirm the message is still in the room history.
4. Switch the second tab to Room 2. Send another message in Room 1 and confirm it appears only in Room 1.
5. In Chrome DevTools **Network → WS**, switch rooms or sign out and check that the previous Pusher connection closes.
6. Open `/api/v2/messages?roomId=1` directly in the browser and confirm the unauthenticated request returns HTTP `401`.

Run the frontend checks from `frontend`:

```powershell
npm run lint
npm run build
```

## Sprint status

The chat implementation includes Google sign-in, token verification, MongoDB message storage, room history, and Pusher delivery through Change Streams. The live verification steps above use the configured Firebase, MongoDB, and Pusher services. Reels integration and the atomic endorsement counter are pending.