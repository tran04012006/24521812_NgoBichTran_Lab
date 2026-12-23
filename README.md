# #JusticeForHimassTanVuu Media Social Platform

> Homework 1 — Full-Stack React 19 Media Social Platform

A full-stack social media application featuring an interactive
newsfeed, incident Stories carousel, authenticated post creation,
signed direct media uploads, optimistic UI updates and real-time
synchronization.

## Student Information

| Information | Details |
|---|---|
| Student Name | Ngo Bich Tran |
| Student ID | 24521812 |
| University | University of Information Technology, VNU-HCM |
| Major | Information Systems |
| Assignment | Homework 1 |
| Project Type | Full-Stack Web Application |

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Production Build](#production-build)
- [REST API](#rest-api)
- [Database Design](#database-design)
- [Authentication](#authentication)
- [Direct Media Upload](#direct-media-upload)
- [Optimistic UI](#optimistic-ui)
- [Real-Time Synchronization](#real-time-synchronization)
- [Accessibility](#accessibility)
- [Testing](#testing)
- [Security](#security)
- [Known Limitations](#known-limitations)

---

## Overview

The application allows users to view community posts,
browse incident stories, publish text and media content,
and interact with posts through Like and Unlike actions.

React 19 manages the frontend interface. Express 5 provides
the REST API, while MongoDB stores post information.

Firebase Authentication manages user identities.
Cloudinary handles direct media uploads.
Pusher delivers real-time post update notifications.

---

## Features

### Authentication

- Google Sign-In using Firebase Authentication.
- User logout.
- Persistent authentication state.
- Firebase ID token verification.
- Protected backend mutation endpoints.

### Interactive Newsfeed

- Posts ordered by creation time.
- Author information and profile pictures.
- Post timestamps.
- Image and video rendering.
- Like and Unlike functionality.
- Loading, empty and error states.
- Responsive post cards.

### Incident Stories

- Horizontal Stories carousel.
- Interactive story viewer.
- Previous and Next navigation.
- Touch scrolling.
- Keyboard navigation.
- Native modal dialog.
- Story position indicators.

### Media Upload

- Text-only posts.
- Image and video selection.
- Local media previews.
- Zod input validation.
- Signed Cloudinary upload parameters.
- Native browser FormData.
- Real-time upload progress.
- Upload cancellation.
- Failed submission recovery.

### Optimistic UI

- Immediate temporary post display.
- Optimistic Like and Unlike.
- Pending publication indicators.
- Automatic rollback after failed requests.
- Server response reconciliation.

### Real-Time Synchronization

- Pusher event subscriptions.
- Real-time post creation.
- Real-time Like and Unlike synchronization.
- Delta synchronization.
- Duplicate post prevention.
- Version-based reconciliation.
- Automatic subscription cleanup.
- Snapshot recovery after reconnection.

### Accessibility

- Semantic HTML elements.
- Keyboard-accessible controls.
- Visible keyboard focus indicators.
- ARIA toggle states.
- Accessible status and error messages.
- Skip navigation link.
- Reduced motion support.
- Responsive layouts.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript Strict | Type safety |
| Vite | Development and production build |
| Firebase Authentication | Google Sign-In |
| Zod | Input validation |
| Pusher JS | Real-time communication |
| CSS | Responsive styling |
| FormData | Media upload |
| XMLHttpRequest | Upload progress tracking |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Server runtime |
| Express 5 | REST API |
| TypeScript | Backend implementation |
| MongoDB Atlas | Database |
| Mongoose 8 | Schema and database operations |
| Firebase Admin SDK | Token verification |
| Cloudinary | Media management |
| Pusher | Event publishing |
| Zod | Request validation |
| dotenv | Environment configuration |

---

## System Architecture

```mermaid
flowchart TD
    A[React 19 Frontend] --> B[Firebase Authentication]

    A -->|REST API| C[Express 5 Backend]

    C -->|Verify ID Token| B

    C --> D[(MongoDB Atlas)]

    C -->|Signed Parameters| A

    A -->|Direct Media Upload| E[Cloudinary]

    C -->|Verify Media| E

    C -->|Publish Events| F[Pusher]

    F -->|Real-Time Updates| A
```

---

## Project Structure

```text
justice-media-platform/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── types/
│   │   └── index.ts
│   ├── .env.example
│   └── package.json
├── .gitignore
├── README.md
└── task_decomposition.md
```

---

## Prerequisites

Install the following software before running the project.

- Node.js 22.12+ or Node.js 24.
- npm.
- Git.
- A modern browser.

The following service accounts are required.

- [MongoDB Atlas](https://cloud.mongodb.com/)
- [Firebase](https://console.firebase.google.com/)
- [Cloudinary](https://console.cloudinary.com/)
- [Pusher Channels](https://dashboard.pusher.com/)

---

## Installation

### 1. Clone the repository

Replace the repository URL with the URL of this repository.

```bash
git clone <repository-url> justice-media-platform
cd justice-media-platform
```

### 2. Install frontend dependencies

```bash
cd client
npm ci
cd ..
```

### 3. Install backend dependencies

```bash
cd server
npm ci
cd ..
```

---

## Environment Configuration

Create environment files using the supplied example files.

### Windows PowerShell

```powershell
Copy-Item client/.env.example client/.env
Copy-Item server/.env.example server/.env
```

### macOS or Linux

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Replace all placeholder values with valid service credentials.

### Frontend Configuration

File: `client/.env`

```dotenv
VITE_API_URL=http://localhost:5000/api/v2

VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

VITE_PUSHER_KEY=your_pusher_key
VITE_PUSHER_CLUSTER=your_pusher_cluster
```

### Backend Configuration

File: `server/.env`

```dotenv
PORT=5000
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb+srv://username:password@cluster.example.mongodb.net/justice_media

FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account@example.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

PUSHER_APP_ID=your_app_id
PUSHER_KEY=your_pusher_key
PUSHER_SECRET=your_pusher_secret
PUSHER_CLUSTER=your_pusher_cluster
```

### MongoDB Atlas

1. Create or select a MongoDB Atlas cluster.
2. Create a database user.
3. Configure network access for the development environment.
4. Copy the connection URI.
5. Set the database name to `justice_media`.
6. Configure `MONGODB_URI`.

### Firebase Authentication

1. Create or select a Firebase project.
2. Register a Web application.
3. Enable Google Sign-In.
4. Add `localhost` to authorized domains.
5. Configure frontend Firebase variables.
6. Generate Firebase Admin service account credentials.
7. Configure backend Firebase variables.

Both applications must use the same Firebase project.

### Cloudinary

1. Create a Cloudinary account.
2. Retrieve the cloud name, API key and API secret.
3. Configure the backend environment variables.

The application uses server-generated signed upload parameters.

### Pusher

1. Create a Pusher Channels application.
2. Retrieve the App ID, Key, Secret and Cluster.
3. Configure the backend credentials.
4. Configure the frontend Key and Cluster.

The frontend and backend must use the same Pusher application.

---

## Running the Application

Open two separate terminals from the project root.

### Terminal 1 — Backend

```bash
cd server
npm run dev
```

Backend address:

http://localhost:5000

Health endpoint:

http://localhost:5000/api/v2/health

### Terminal 2 — Frontend

```bash
cd client
npm run dev
```

Frontend address:

http://localhost:5173

Sign in using Google to create posts and interact with the feed.

Guests can view posts and browse stories.

---

## Production Build

### Backend

```bash
cd server
npm run build
npm start
```

The compiled backend is generated in `server/dist`.

### Frontend

```bash
cd client
npm run build
```

The frontend production output is generated in `client/dist`.

### Local production preview

Stop the frontend development server before running:

```bash
npm run preview -- --port 5173 --strictPort
```

For external deployment, configure the frontend API URL,
backend CORS origin and Firebase authorized domains.

---

## REST API

Base URL:

```text
http://localhost:5000/api/v2
```

### Available Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Server health |
| GET | `/posts` | Public | Retrieve posts |
| GET | `/posts/:id` | Public | Retrieve one post |
| POST | `/posts` | Required | Create a post |
| PATCH | `/posts/:id/like` | Required | Toggle Like |
| POST | `/media/sign` | Required | Generate upload signature |

### Authentication Header

```http
Authorization: Bearer <firebase-id-token>
```

### Create Text Post

```http
POST /api/v2/posts
Content-Type: application/json
Authorization: Bearer <firebase-id-token>
```

```json
{
  "content": "My first community post"
}
```

### Create Media Post

```json
{
  "content": "Sharing an image",
  "mediaUrl": "https://res.cloudinary.com/example/image/upload/example.jpg",
  "mediaPublicId": "justice-media/user-id/asset-uuid",
  "mediaType": "image"
}
```

The actual media values must come from a successful signed
Cloudinary upload associated with the authenticated user.

### Request Upload Signature

```http
POST /api/v2/media/sign
Content-Type: application/json
Authorization: Bearer <firebase-id-token>
```

```json
{
  "resourceType": "image"
}
```

Supported resource types:

- `image`
- `video`

### Toggle Like

```http
PATCH /api/v2/posts/<post-id>/like
Authorization: Bearer <firebase-id-token>
```

No request body is required.

### HTTP Response Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Post created |
| 400 | Invalid request |
| 401 | Authentication required or invalid token |
| 404 | Post not found |
| 500 | Internal server error |
| 502 | External media verification failed |
| 503 | Database unavailable |

---

## Database Design

The application uses a MongoDB collection named `posts`.

### Post Schema

| Field | Type | Description |
|---|---|---|
| `_id` | ObjectId | Unique post identifier |
| `authorId` | String | Firebase UID |
| `authorName` | String | Author name |
| `authorAvatar` | String | Profile picture URL |
| `content` | String | Post content |
| `mediaUrl` | String | Cloudinary media URL |
| `mediaPublicId` | String | Cloudinary asset identifier |
| `mediaType` | String or null | Image or video |
| `likes` | String[] | Firebase user IDs |
| `createdAt` | Date | Creation timestamp |
| `updatedAt` | Date | Update timestamp |
| `__v` | Number | Document version |

### Automatic Timestamps

```typescript
{
  timestamps: true
}
```

### Database Index

```typescript
postSchema.index({
  createdAt: -1
});
```

The newsfeed retrieves posts in descending creation order.

---

## Authentication

The authentication workflow consists of the following steps.

1. The user signs in with Google.
2. Firebase Authentication establishes the user session.
3. The frontend retrieves a Firebase ID token.
4. The frontend includes the token in the Authorization header.
5. Firebase Admin verifies the token.
6. Express attaches the verified identity to the request.
7. The protected controller executes.

Unauthenticated mutation requests return HTTP 401.

Author identity is derived from the verified Firebase token.

---

## Direct Media Upload

Media files are transferred directly from the browser
to Cloudinary.

```mermaid
sequenceDiagram
    participant C as React
    participant S as Express
    participant U as Cloudinary
    participant D as MongoDB

    C->>S: Request signed parameters
    S->>S: Verify Firebase token
    S-->>C: Return upload signature
    C->>U: Upload using FormData
    U-->>C: Return media metadata
    C->>S: Submit post metadata
    S->>U: Verify uploaded asset
    S->>D: Save post
    S-->>C: Return confirmed post
```

The upload interface uses native FormData and XMLHttpRequest
progress events.

### Client-Side Validation

| Input | Limit |
|---|---|
| Post content | 2,000 characters |
| Image | 10 MB |
| Video | 50 MB |
| Image formats | JPEG, PNG, WebP, GIF |
| Video formats | MP4, WebM |

Provider restrictions may impose additional upload limits.

---

## Optimistic UI

The application maintains confirmed and pending states.

### Post Creation

1. Validate the submitted input.
2. Generate a temporary post identifier.
3. Display the temporary post.
4. Upload selected media.
5. Submit post metadata.
6. Replace the temporary post with the confirmed database post.
7. Remove the temporary post if publication fails.

### Like and Unlike

1. Display the intended Like state immediately.
2. Submit the authenticated PATCH request.
3. Reconcile the confirmed result.
4. Restore the confirmed state after a failed request.

---

## Real-Time Synchronization

Pusher Channels delivers post change notifications.

### Channel

```text
justice-feed
```

### Events

| Event | Purpose |
|---|---|
| `post-created` | Notify connected clients of new posts |
| `post-updated` | Notify connected clients of Like changes |

### Event Payload

```json
{
  "postId": "675aa102ab12345678901234"
}
```

The frontend retrieves the changed post through:

```http
GET /api/v2/posts/:id
```

Synchronization uses:

- Delta updates during normal operation.
- MongoDB `_id` for duplicate prevention.
- Document versions for outdated response prevention.
- Deferred updates during optimistic publication.
- Snapshot synchronization after subscription.
- Automatic listener cleanup.
- Channel unsubscription and connection cleanup.

---

## Accessibility

The application is designed around WCAG 2.2 AA requirements.

Implemented accessibility features include:

- Semantic buttons and article elements.
- Accessible button names.
- `aria-pressed` Like states.
- Keyboard focus indicators.
- Accessible form labels.
- Native upload progress elements.
- Screen reader status messages.
- Keyboard-accessible story navigation.
- Native modal dialogs.
- Skip navigation.
- Reduced motion support.
- Responsive layouts.

### Keyboard Controls

| Key | Action |
|---|---|
| Tab | Navigate forward |
| Shift + Tab | Navigate backward |
| Enter | Activate controls |
| Space | Activate buttons |
| Arrow Left | Previous story |
| Arrow Right | Next story |
| Home | First carousel card |
| End | Last carousel card |
| Escape | Close story viewer |

Accessibility verification should include manual keyboard
testing, screen reader testing, media accessibility review
and automated accessibility audits.

---

## Testing

### Frontend Build

```bash
cd client
npm run build
```

### Frontend Lint

```bash
npm run lint
```

### Backend Build

```bash
cd server
npm run build
```

### Health Check

```bash
curl http://localhost:5000/api/v2/health
```

Expected response:

```json
{
  "success": true,
  "message": "Server is running",
  "database": "Connected"
}
```

### Authentication Test

```bash
curl -i -X POST http://localhost:5000/api/v2/posts
```

Expected status:

```text
401 Unauthorized
```

### Manual Integration Tests

| Test | Expected Behavior |
|---|---|
| Google Sign-In | Authenticated session |
| Refresh | Authentication persists |
| Sign out | Session removed |
| Text post | Post saved successfully |
| Image upload | Image displayed |
| Video upload | Video displayed |
| Upload progress | Actual progress displayed |
| Upload cancellation | Temporary post removed |
| Optimistic Like | Immediate interface update |
| Failed mutation | Previous state restored |
| Pusher event | Connected feeds synchronize |
| Duplicate event | One confirmed post per ID |
| Keyboard navigation | Interactive controls accessible |
| Responsive layout | Content remains usable |

### Real-Time Testing

1. Open the application in two browser windows.
2. Sign in using separate accounts.
3. Create a post in the first window.
4. Verify that the second window receives the post.
5. Like the post in the second window.
6. Verify that the first window receives the updated count.
7. Confirm that no duplicate posts appear.

---

## Security

- Firebase ID tokens protect mutation endpoints.
- Backend credentials are stored in environment variables.
- Cloudinary signatures are generated on the server.
- Uploaded media ownership and metadata are verified.
- Zod validates request data.
- Author identity comes from Firebase authentication.
- Environment files are excluded from Git.
- Application code uses Cloudinary for media storage.
- Pusher events contain post identifiers.

Never commit private API secrets, Firebase service account
credentials or MongoDB connection credentials.

---

## Known Limitations

- Incident Stories use predefined demonstration content.
- The newsfeed currently retrieves all available posts.
- User-generated media requires appropriate descriptions,
  captions and audio descriptions where applicable.
- File size restrictions are currently enforced by the
  frontend and applicable Cloudinary account limits.
- Real-time delivery depends on Pusher availability.
- A publication retry after a lost server response may
  create an additional database post.
- Uploaded assets may remain in Cloudinary if publication
  fails after upload completion.

---

## Author

**Ngo Bich Tran**

Student ID: 24521812

University of Information Technology, VNU-HCM

Information Systems