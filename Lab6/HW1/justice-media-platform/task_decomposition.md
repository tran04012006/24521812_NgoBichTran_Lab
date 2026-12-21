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

## Task 7 - Signed Media Upload API

### Objective
Implement a secure Cloudinary signed upload endpoint
using Express 5 and Firebase authentication.

### Subtasks
- [x] Configure Cloudinary SDK.
- [x] Load Cloudinary credentials from environment variables.
- [x] Create media request validation schema.
- [x] Implement signed upload controller.
- [x] Generate unique media public IDs.
- [x] Generate timestamp-based upload signatures.
- [x] Implement POST /api/v2/media/sign.
- [x] Integrate the route with Express.
- [x] Protect the endpoint using Firebase authentication.
- [x] Upload images and videos directly from the browser using signed fields.
- [x] Verify signed fields, unique public IDs and timestamps in local tests.
- [x] Verify invalid request bodies return HTTP 400.
- [x] Verify missing, invalid and expired tokens return HTTP 401.
- [x] Test image and video requests in the browser with simulated Cloudinary responses.
- [ ] Verify a direct browser upload with a live Cloudinary account.

### Acceptance Criteria
- POST /api/v2/media/sign is available.
- Only authenticated users receive upload signatures.
- Invalid request bodies return HTTP 400.
- Missing or invalid authentication returns HTTP 401.
- Upload signatures use server-generated timestamps.
- Cloudinary API secret remains on the backend.
- Media uploads directly from browser to Cloudinary.
- No GridFS dependencies are introduced.
- TypeScript compilation succeeds.

### Commit
feat: implement secure Cloudinary signed media upload API

## Task 8 - Post REST API

### Objective
Implement REST API endpoints for retrieving posts,
creating posts and toggling likes.

### Subtasks
- [x] Implement GET /api/v2/posts.
- [x] Retrieve posts in descending creation order.
- [x] Implement POST /api/v2/posts.
- [x] Validate post input using Zod.
- [x] Retrieve author information from Firebase.
- [x] Verify uploaded Cloudinary media ownership.
- [x] Store post information in MongoDB.
- [x] Implement PATCH /api/v2/posts/:id/like.
- [x] Validate MongoDB ObjectId.
- [x] Implement atomic like and unlike operations.
- [x] Prevent duplicate likes.
- [x] Integrate post routes into Express.
- [x] Test API endpoints.

### Verification
The browser checks passed 17/17 against an isolated local MongoDB instance.
Firebase Admin verified locally signed test tokens. Cloudinary responses were
simulated for image, video and error cases. Three concurrent batches of
52 total like toggles preserved the expected user IDs without duplicates.
Live Google sign-in, Cloudinary assets and MongoDB Atlas remain unverified.

### Acceptance Criteria
- Posts are returned newest first.
- Authenticated users can create posts.
- Text-only and media posts are supported.
- Empty posts are rejected.
- Invalid media references are rejected.
- Users cannot impersonate another author.
- Users can like and unlike posts.
- A user cannot appear twice in the likes array.
- Invalid post IDs return HTTP 400.
- Missing posts return HTTP 404.
- Unauthorized mutations return HTTP 401.
- TypeScript compilation succeeds.

### Commit
feat: implement post REST API and atomic like toggle

## Task 9 - Newsfeed Interface

### Objective
Implement an interactive and responsive newsfeed
using React 19 and TypeScript Strict.

### Subtasks
- [x] Define TypeScript Post interfaces.
- [x] Implement GET posts API service.
- [x] Implement toggle like API service.
- [x] Create reusable PostCard component.
- [x] Create NewsFeed component.
- [x] Display author information.
- [x] Display post timestamps.
- [x] Display image and video media.
- [x] Implement Like and Unlike buttons.
- [x] Display loading states.
- [x] Display error states.
- [x] Display empty feed states.
- [x] Implement request cleanup using AbortController.
- [x] Use stable MongoDB _id keys.
- [x] Implement semantic HTML buttons.
- [x] Implement aria-pressed states.
- [x] Implement responsive CSS.
- [x] Verify TypeScript compilation.

### Verification
The frontend build and lint checks passed. Browser tests used the Task 8 API
and an isolated MongoDB instance with local media and a test sign-in.
Like state persisted after a reload. Retry, keyboard controls, guest access
and request cancellation passed. The feed fit all six widths from 320 to
1440 pixels. Live Google sign-in and Cloudinary delivery remain unverified.

### Acceptance Criteria
- Posts are retrieved from the backend.
- Posts appear newest first.
- Images and videos display correctly.
- Authenticated users can like and unlike posts.
- Unauthenticated users can view posts.
- Like buttons use aria-pressed.
- Post cards use stable _id keys.
- Loading and error states are handled.
- API requests are cleaned up on unmount.
- No React key warnings.
- No TypeScript compilation errors.

### Commit
feat: implement responsive React 19 newsfeed interface

## Task 10 - Interactive Incident Stories Carousel

### Objective
Implement an accessible and responsive incident Stories
carousel using React 19 and TypeScript Strict.

### Subtasks
- [x] Define the Story TypeScript interface.
- [x] Prepare demonstration incident stories.
- [x] Create the Stories carousel component.
- [x] Implement horizontal scrolling.
- [x] Implement Previous and Next navigation.
- [x] Implement touch scrolling.
- [x] Create an interactive story viewer.
- [x] Implement story position indicators.
- [x] Implement keyboard arrow navigation.
- [x] Implement Escape key support.
- [x] Implement accessible dialog behavior.
- [x] Use stable _id keys.
- [x] Integrate Stories above the newsfeed.
- [x] Implement responsive styling.
- [x] Verify TypeScript compilation.

### Verification
The frontend build and lint checks passed. Browser tests covered all seven
stories, scroll controls, simulated touch input, keyboard navigation, focus
return, reduced motion and the five requested viewport widths. The feed,
image and video posts, and like toggles passed with local test data.
Sign-in and sign-out used a test account simulation. Live Google sign-in
remains unverified.

### Acceptance Criteria
- Stories appear above the newsfeed.
- Users can scroll through stories horizontally.
- Users can open individual stories.
- Users can navigate between stories.
- Users can close the story viewer.
- Keyboard navigation works correctly.
- Touch scrolling works on mobile devices.
- Focus returns to the opening button.
- Story cards use semantic buttons.
- No React key warnings.
- No TypeScript compilation errors.

### Commit
feat: implement interactive accessible incident stories carousel

## Task 11 - Direct Media Upload

### Objective
Implement a secure media upload interface using React 19,
native FormData, XMLHttpRequest and Cloudinary signed uploads.

### Subtasks
- [x] Define media upload TypeScript interfaces.
- [x] Implement Zod input validation.
- [x] Implement text-only post creation.
- [x] Implement image and video selection.
- [x] Implement media preview.
- [x] Implement selected media removal.
- [x] Request signed Cloudinary upload parameters.
- [x] Retrieve Firebase authentication tokens.
- [x] Implement native browser FormData.
- [x] Upload media directly to Cloudinary.
- [x] Implement real-time upload progress.
- [x] Implement upload cancellation.
- [x] Submit uploaded media metadata to Express.
- [x] Update the newsfeed after successful publication.
- [x] Handle upload and publication errors.
- [x] Clean up temporary preview URLs.
- [x] Implement responsive and accessible styling.
- [x] Verify TypeScript compilation.

### Verification
The frontend build and lint checks passed. Browser tests used the Express API,
isolated MongoDB, locally signed Firebase test tokens and a Cloudinary simulator.
Text, image and video posts appeared after server confirmation. Tests covered
file limits, preview cleanup, byte progress, cancellation and retrying a failed
publication without uploading twice. Live Google sign-in, Cloudinary delivery
and MongoDB Atlas remain unverified.

### Acceptance Criteria
- Authenticated users can create text posts.
- Authenticated users can upload images and videos.
- Selected media is previewed before uploading.
- Invalid files are rejected.
- Empty posts are rejected.
- Upload requests use native FormData.
- Progress reflects actual uploaded bytes.
- Users can cancel active uploads.
- Media uploads directly to Cloudinary.
- MongoDB stores media references.
- New posts appear without refreshing the page.
- Failed submissions preserve the draft.
- No Cloudinary API secrets are exposed.
- No TypeScript compilation errors.

### Commit
feat: implement signed direct media uploads with real-time progress

## Task 12 - Optimistic UI Updates

### Objective
Implement optimistic UI updates using React 19 and
TypeScript Strict to improve interaction responsiveness.

### Subtasks
- [x] Define optimistic post state.
- [x] Generate unique temporary post IDs.
- [x] Display new posts before server confirmation.
- [x] Display pending publication indicators.
- [x] Preview media inside optimistic posts.
- [x] Replace temporary posts with confirmed MongoDB posts.
- [x] Remove temporary posts when publication fails.
- [x] Remove temporary posts when uploads are cancelled.
- [x] Implement optimistic Like and Unlike.
- [x] Update like counts immediately.
- [x] Restore previous like states after failure.
- [x] Prevent duplicate post entries.
- [x] Prevent duplicate pending Like requests.
- [x] Preserve existing upload progress functionality.
- [x] Clean up pending requests and temporary media URLs.
- [x] Verify TypeScript compilation.

### Verification
The strict TypeScript build and frontend lint passed. Browser checks used the
Express API and an isolated MongoDB instance with Firebase and Cloudinary test
fixtures. Delayed responses verified temporary post IDs, immediate counts,
independent Like and Unlike states, rollback, and duplicate-click prevention.
Media checks covered image and video previews, upload progress visibility,
cancellation, draft retention, and retry after publication failure without
uploading twice. Temporary preview URLs were released and confirmed posts
persisted after refresh. Live Google sign-in and Cloudinary delivery were
outside this test run.

### Acceptance Criteria
- New posts appear immediately after clicking Publish.
- Pending posts display a publication indicator.
- Confirmed posts contain MongoDB-generated IDs.
- Failed posts disappear automatically.
- Failed submissions preserve the draft.
- Like and Unlike update immediately.
- Failed Like requests restore the confirmed state.
- Multiple posts can process independent Like requests.
- No duplicate posts appear after confirmation.
- Stable post keys are maintained.
- No TypeScript compilation errors.

### Commit
feat: implement optimistic post creation and like updates with rollback

## Task 13 - Pusher Real-Time Integration

### Objective
Implement real-time newsfeed synchronization using Pusher
with delta updates, automatic cleanup and duplicate prevention.

### Subtasks
- [x] Configure Pusher backend SDK.
- [x] Configure Pusher frontend SDK.
- [x] Define consistent channel and event names.
- [x] Publish events after successful post creation.
- [x] Publish events after successful Like operations.
- [x] Publish events after successful Unlike operations.
- [x] Implement React Pusher subscription hook.
- [x] Retrieve only changed posts during normal synchronization.
- [x] Prevent duplicate posts using MongoDB _id.
- [x] Prevent outdated events from replacing newer data.
- [x] Preserve optimistic UI functionality.
- [x] Implement automatic event listener cleanup.
- [x] Implement channel unsubscription.
- [x] Implement WebSocket disconnection cleanup.
- [x] Synchronize missed changes after reconnection.
- [x] Test synchronization using multiple browser windows.

### Acceptance Criteria
- New posts appear across connected browsers.
- Like and Unlike changes synchronize automatically.
- Normal events do not reload the entire newsfeed.
- Duplicate events do not create duplicate posts.
- Older post versions cannot overwrite newer versions.
- Optimistic posts reconcile correctly.
- Event listeners are removed on component unmount.
- Pusher credentials remain secure.
- React Strict Mode does not leave duplicate subscriptions.
- TypeScript compilation succeeds.

### Verification
Both TypeScript builds and frontend lint passed. Two browser sessions used the
Pusher SDKs with a local Channels-compatible WebSocket service, Firebase test
users, the Express API, and an isolated MongoDB instance. Tests verified
single-post reads, per-user Like and Unlike counts, optimistic reconciliation,
duplicate and out-of-order delivery, catch-up after reconnecting, and
subscription cleanup across sign-out and sign-in. The single-post endpoint
returned 400 for an invalid ID and 404 for a missing post. Hosted Pusher
delivery requires valid Channels credentials in the existing environment files.
## Task 15 - Final Verification and Submission

### Objective
Complete the final verification, documentation and
submission of the full-stack media social platform.

### Subtasks

#### Project Verification
- [ ] Verify the final project structure.
- [ ] Verify React 19 installation.
- [ ] Verify TypeScript strict mode.
- [ ] Verify Express 5 installation.
- [ ] Verify Mongoose 8 installation.
- [ ] Verify frontend production build.
- [ ] Verify backend production build.
- [ ] Verify ESLint results.

#### Security Verification
- [ ] Verify environment variables are excluded from Git.
- [ ] Verify Firebase credentials are protected.
- [ ] Verify Cloudinary API secret is protected.
- [ ] Verify Pusher secret is protected.
- [ ] Verify unauthorized mutations return HTTP 401.
- [ ] Verify zero GridFS dependencies.
- [ ] Verify zero legacy Heroku endpoints.

#### Functional Verification
- [ ] Verify Google authentication.
- [ ] Verify newsfeed functionality.
- [ ] Verify Stories carousel.
- [ ] Verify post creation.
- [ ] Verify signed media uploads.
- [ ] Verify real-time upload progress.
- [ ] Verify optimistic UI updates.
- [ ] Verify Pusher delta synchronization.
- [ ] Verify automatic subscription cleanup.
- [ ] Verify duplicate prevention.
- [ ] Verify accessibility and keyboard navigation.
- [ ] Verify zero application console warnings.

#### Documentation
- [ ] Complete README.md.
- [ ] Document installation instructions.
- [ ] Document environment configuration.
- [ ] Document REST API endpoints.
- [ ] Document application architecture.
- [ ] Document testing instructions.
- [ ] Update task_decomposition.md.

#### Submission
- [ ] Verify more than 10 Git commits.
- [ ] Verify all required source files are committed.
- [ ] Verify Part 2 Slide 30 code contracts.
- [ ] Push the final repository to GitHub.
- [ ] Verify repository access.
- [ ] Submit the required repository link.

### Acceptance Criteria
- Frontend and backend production builds succeed.
- All mandatory functionality is verified.
- Required accessibility checks are completed.
- No sensitive credentials are committed.
- README.md provides sufficient setup instructions.
- Git history contains more than 10 commits.
- The repository is accessible to the instructor.
- All assignment submission requirements are satisfied.

### Commit
docs: finalize project documentation and submission checklist