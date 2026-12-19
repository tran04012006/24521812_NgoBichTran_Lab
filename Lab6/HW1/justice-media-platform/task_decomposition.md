# Homework 1 - JusticeForHimassTanVuu Media Social Platform

## Task 1 - Project Initialization

### Objective
Initialize a full-stack application using React 19,
TypeScript Strict and Express 5.

### Subtasks
- [x] Initialize Git repository.
- [x] Initialize React 19 with Vite.
- [x] Enable TypeScript strict mode.
- [x] Initialize Express 5 backend.
- [x] Install required dependencies.
- [x] Configure development scripts.
- [x] Configure .gitignore.
- [x] Verify frontend and backend startup.

### Acceptance Criteria
- React 19 uses createRoot.
- TypeScript strict mode is enabled.
- Express 5 server runs successfully.
- Frontend and backend run independently.
- No startup errors or console warnings.

### Commit
chore: initialize React 19 and Express 5 project

## Task 2 - Environment Configuration

### Objective
Prepare environment variables for MongoDB, Firebase,
Cloudinary and Pusher integration.

### Subtasks
- [x] Configure frontend environment variables.
- [x] Configure backend environment variables.
- [ ] Prepare MongoDB Atlas connection URI.
- [ ] Prepare Firebase client configuration.
- [ ] Prepare Firebase Admin credentials.
- [ ] Prepare Cloudinary credentials.
- [ ] Prepare Pusher credentials.
- [x] Configure Zod environment validation.
- [x] Create environment example files.
- [x] Verify credentials are excluded from Git.

### Acceptance Criteria
- Environment variables are loaded successfully.
- Sensitive credentials remain on the backend.
- Required environment variables are validated.
- Environment example files contain no real secrets.
- Both applications build and start successfully.

### Commit
chore: configure environment variables and validation

## Task 3 - Database Connection

### Objective
Connect the Express 5 backend to MongoDB Atlas using Mongoose 8.

### Subtasks
- [x] Create database configuration file.
- [ ] Connect to MongoDB Atlas using Mongoose.
- [x] Load MongoDB URI from environment variables.
- [x] Handle database connection errors.
- [x] Start Express after successful database connection.
- [x] Verify database connection through the health endpoint.

### Acceptance Criteria
- MongoDB Atlas connects successfully.
- Express starts after MongoDB is connected.
- Invalid database credentials prevent server startup.
- Database credentials are excluded from source code.
- TypeScript compilation succeeds.

### Commit
feat: connect MongoDB Atlas using Mongoose 8

## Task 4 - Database Schema and Validation

### Objective
Implement the Mongoose 8 Post schema and Zod validation
for the social media platform.

### Subtasks
- [x] Create the Post model.
- [x] Define author information.
- [x] Define post content.
- [x] Define image and video metadata.
- [x] Define likes using Firebase user IDs.
- [x] Enable automatic timestamps.
- [x] Create descending createdAt index.
- [x] Implement Zod post creation validation.
- [x] Implement Zod post ID validation.
- [x] Initialize the Post model.
- [x] Verify the collection and database indexes.

### Acceptance Criteria
- Mongoose 8 Post schema is implemented.
- Schema uses timestamps: true.
- Schema contains index { createdAt: -1 }.
- Invalid post inputs are rejected.
- Empty posts without media are rejected.
- Author identity cannot be supplied through post input.
- Media references are stored without GridFS.
- TypeScript compilation succeeds.

### Commit
feat: implement Post schema and Zod validation

## Task 5 - Firebase Authentication

### Objective
Implement Firebase v10+ authentication using Google Sign-In
in the React 19 frontend.

### Subtasks
- [ ] Enable Google authentication in Firebase Console.
- [ ] Configure Firebase authorized domains.
- [x] Initialize Firebase SDK.
- [x] Implement Google Sign-In.
- [x] Implement user logout.
- [x] Implement authentication state listener.
- [x] Implement Firebase ID token retrieval.
- [x] Implement authentication listener cleanup.
- [x] Display authenticated user information.
- [x] Handle authentication loading and errors.
- [x] Verify authentication persistence.

### Acceptance Criteria
- Users can sign in with Google.
- Users can sign out successfully.
- Authentication persists after refreshing the page.
- Firebase ID tokens can be retrieved.
- Authentication listeners are cleaned up automatically.
- No duplicate authentication listeners.
- No TypeScript compilation errors.

### Commit
feat: implement Firebase Google authentication

## Task 6 - Express Authentication Guard

### Objective
Implement Firebase Bearer Token authentication middleware
to protect Express 5 mutation endpoints.

### Subtasks
- [x] Initialize Firebase Admin SDK.
- [x] Load Firebase credentials from environment variables.
- [x] Extend Express Request types.
- [x] Extract Bearer tokens from Authorization headers.
- [x] Verify Firebase ID tokens.
- [x] Attach authenticated user information to requests.
- [x] Protect POST, PUT, PATCH and DELETE requests.
- [x] Reject missing authentication with HTTP 401.
- [x] Reject invalid authentication with HTTP 401.
- [x] Verify authenticated requests in local HTTP tests (`cd server && npm test`).
- [ ] Verify a Google sign-in ID token from the configured Firebase project.
- [x] Verify TypeScript compilation.

### Acceptance Criteria
- Firebase Admin SDK initializes successfully.
- All mutation endpoints require authentication.
- Missing tokens return HTTP 401.
- Invalid tokens return HTTP 401.
- Expired tokens return HTTP 401.
- Valid tokens provide authenticated user information.
- Public read endpoints remain accessible.
- Firebase credentials remain on the backend.
- TypeScript strict mode is maintained.

### Commit
feat: implement Firebase Bearer token authentication guard
