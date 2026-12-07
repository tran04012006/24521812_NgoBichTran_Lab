# Task 1 - Project Initialization

## Objective
Initialize the full-stack Telemetry Reels Platform
using React 19, Express 5 and Mongoose 8.

## Task Decomposition

- [ ] Initialize the Git repository.
- [ ] Create the React 19 frontend using Vite.
- [ ] Initialize the Express 5 backend.
- [ ] Install Mongoose 8 and required dependencies.
- [ ] Configure environment variables.
- [ ] Configure .gitignore.
- [ ] Verify that the frontend and backend run successfully.
- [ ] Commit the completed initialization.

## Acceptance Criteria

- React 19 frontend runs successfully.
- Express 5 backend runs successfully.
- Mongoose 8 is installed.
- Environment variables are not committed.
- Project structure is ready for subsequent tasks.

## Scope

Project initialization only.
No business logic or additional features.

# Task 2 - Prepare Evidence Data

## Objective

Prepare structured esports evidence data for the
Telemetry Reels Platform.

## Task Decomposition

- [ ] Verify esports case information and ban timeline.
- [ ] Collect evidence video clips.
- [ ] Verify video frame rates.
- [ ] Prepare telemetry metadata.
- [ ] Create a JSON evidence dataset.
- [ ] Commit the evidence dataset.

## Acceptance Criteria

- Evidence clips have unique identifiers.
- Evidence clips contain player tags.
- Evidence clips contain tournament stages.
- Evidence clips contain video paths.
- Telemetry metadata includes fps,
  verticalRecoilDeg and syncOffsetMs.
- Case information is supported by reliable sources.
- Unverified information is not presented as fact.

## Scope

Evidence data preparation only.
No database connection, API or frontend implementation.
# Task 3 - Database Connection

## Objective

Connect the Express 5 backend to MongoDB Atlas
using Mongoose 8.

## Task Decomposition

- [ ] Create a MongoDB Atlas database.
- [ ] Configure database authentication.
- [ ] Configure network access.
- [ ] Add the MongoDB URI to environment variables.
- [ ] Implement the database connection.
- [ ] Integrate the connection into Express.
- [ ] Verify the database connection.
- [ ] Commit the completed implementation.

## Acceptance Criteria

- Backend connects successfully to MongoDB.
- Mongoose 8 is used.
- Database credentials are stored in .env.
- Backend starts only after connecting to MongoDB.
- Connection errors are handled correctly.
- Database credentials are not committed to Git.

## Scope

Database connection only.
No schemas, data insertion or business APIs.

# Task 4 - Database Schemas

## Objective

Create MongoDB schemas using Mongoose 8 and
insert the mock reel dataset into the database.

## Task Decomposition

- [ ] Create the models directory.
- [ ] Implement the Reel schema.
- [ ] Implement the AppealSignature schema.
- [ ] Create a compound unique index.
- [ ] Create a database seed script.
- [ ] Insert mock reel data into MongoDB.
- [ ] Verify collections and indexes.
- [ ] Commit the completed implementation.

## Acceptance Criteria

- Reel documents store video and telemetry metadata.
- Every Reel document has a unique ObjectId.
- AppealSignature stores reelId and voterHash.
- The compound index prevents duplicate endorsements.
- Four mock reels are stored in MongoDB.
- Running the seed script again does not duplicate reels.
- Running the seed script does not reset endorsements.

## Scope

Database schemas and initial data insertion only.
No REST API or frontend implementation.

# Task 5 - Reel API

## Objective

Retrieve reel data from MongoDB using Express 5 and Mongoose 8.

## Task Decomposition

- [x] Create the routes directory.
- [x] Implement GET /api/v2/reels.
- [x] Retrieve reel documents from MongoDB.
- [x] Return reel data in JSON format.
- [x] Handle database errors.
- [x] Register the route in Express.
- [x] Test the endpoint.
- [x] Test the Vite API proxy.
- [x] Commit the completed implementation.

## Acceptance Criteria

- GET /api/v2/reels returns HTTP 200 and all stored reels.
- Each reel includes a stable `_id`, video URL, player tag, tournament stage,
  telemetry metadata, and endorsement count.
- Database errors return HTTP 500 with a JSON message.
- The Vite proxy forwards requests to the Express endpoint.

## Scope

Read-only Reel API. No endorsement API, filtering logic, or frontend UI.

# Task 6 - Idempotent Atomic Endorse API

## Objective

Implement endorsements using Express 5, Mongoose 8, and MongoDB transactions.

## Task Decomposition

- [x] Implement `PATCH /api/v2/reels/:id/endorse`.
- [x] Validate the reel ID and `voterHash`, and handle missing reels.
- [x] Pair the atomic `$inc` with an `AppealSignature` insert in one transaction.
- [x] Ensure the unique `(reelId, voterHash)` index is ready before startup.
- [x] Return HTTP 409 on duplicate-key error `E11000`.
- [x] Test successful, invalid, missing, duplicate, and concurrent requests.
- [x] Commit the completed implementation.

## Acceptance Criteria

- A valid endorsement returns HTTP 200 with the reel ID and updated count.
- Invalid input returns HTTP 400 and a nonexistent reel returns HTTP 404.
- Repeated endorsements by the same voter on the same reel return HTTP 409.
- A voter can endorse different reels. Each distinct vote is counted once.
- If either write fails, neither write is committed.

## Scope

Backend endorsement API only. No frontend endorsement button or authentication.

# Task 7 - Vertical Video Feed

## Objective

Build a vertical reel feed with React 19, native HTML video, and CSS Scroll Snap.

## Task Decomposition

- [x] Create `ReelCard` with manual playback controls and a mock video label.
- [x] Fetch `GET /api/v2/reels` and render reels using stable `_id` keys.
- [x] Cancel obsolete requests with `AbortController`.
- [x] Handle loading, empty, and error states.
- [x] Use `100dvh` and vertical CSS Scroll Snap.
- [x] Test scrolling, remote video playback, and the production build.
- [x] Commit the completed implementation.

## Acceptance Criteria

- Each reel fills one viewport and scrolls to a stable snap position.
- Each reel displays its title, player, tournament stage, and description.
- Remote MP4s play through native controls, and mock videos are clearly labeled.
- The feed supports keyboard focus and displays API failures.

## Scope

Vertical feed and manual video playback. No autoplay, telemetry HUD, filtering,
or endorsement button.

# Task 8 - Automatic Video Playback

## Objective

Use IntersectionObserver and the HTML video API to play the visible reel.

## Task Decomposition

- [x] Attach refs to the reel card and video.
- [x] Observe visibility within the scrolling feed.
- [x] Play muted video at 60% visibility and pause below that threshold.
- [x] Handle rejected playback promises and preserve native controls.
- [x] Disconnect the observer and pause playback during cleanup.
- [x] Test scrolling, manual pause, Strict Mode, and the production build.
- [x] Commit the completed implementation.

## Acceptance Criteria

- The visible video starts automatically when the browser allows muted playback.
- Off-screen reels pause as the user scrolls.
- Rapid scrolling and blocked playback do not cause unhandled rejections.
- Users can still pause and resume playback with native controls.

## Scope

Automatic playback only. No telemetry HUD, filtering, or endorsement controls.

# Task 9 - Recoil Telemetry HUD

## Objective

Display each reel's FPS, vertical recoil angle, and synchronization offset using
React 19 and a CSS-animated HUD.

## Task Decomposition

- [x] Render the telemetry values and identify simulated data.
- [x] Integrate the HUD with `ReelCard` and preserve automatic video playback.
- [x] Animate the ticker using CSS `@keyframes` with pause and resume controls.
- [x] Respect reduced-motion preferences and adapt to short screens.
- [x] Test telemetry rendering, keyboard controls, playback, and the build.
- [x] Commit the completed implementation.

## Acceptance Criteria

- Each reel displays its own FPS, recoil in degrees, and sync offset in milliseconds.
- Missing fields display `N/A`, and zero values display as zero.
- Users can pause or resume the ticker. Reduced motion keeps the static metrics visible.
- The video remains usable on short screens and auto-plays as reels enter view.

## Scope

Telemetry HUD only. No filtering, endorsement controls, or additional APIs.

# Task 10 - Zero-Effect Derived Filtering

## Objective

Filter the reel feed by player, tournament stage, or both in React 19.

## Task Decomposition

- [x] Derive filter options from the loaded reels and store the two selections.
- [x] Filter the loaded reels during render and preserve stable `_id` keys.
- [x] Add accessible filter buttons, a result count, and an empty state.
- [x] Reset scroll position after a selection and keep filters above the feed.
- [x] Preserve request cancellation, automatic playback, and the telemetry HUD.
- [x] Verify all nine filter combinations, request counts, and the production build.
- [x] Commit the completed implementation.

## Acceptance Criteria

- Both filters work independently and together.
- Filter changes do not trigger additional API requests.
- Each filter group identifies its selected button with `aria-pressed`.
- The feed shows a result count and a clear message when nothing matches.

## Scope

Frontend filtering only. No new endpoints or dependencies.

# Task 11 - Integration and Testing

## Objective

Connect the React reel feed to the atomic endorsement API and verify the flow end to end.

## Task Decomposition

- [x] Store an anonymous voter identifier in `localStorage`.
- [x] Send endorsements to `PATCH /api/v2/reels/:id/endorse`.
- [x] Display the server count and handle pending, success, duplicate, and failure states.
- [x] Preserve endorsement state across filtering and recover from failed requests.
- [x] Verify playback, telemetry, filtering, keyboard access, and concurrent endorsements.
- [x] Verify the production build and create the Task 11 commit.

## Acceptance Criteria

- Successful requests update the visible count from the API response.
- Duplicate requests receive HTTP 409 and leave the count unchanged.
- A pending request prevents additional submissions for the same reel.
- The voter identifier survives page refresh. The API confirms a prior endorsement on retry.
- A failed request leaves the count unchanged and allows another attempt.

## Scope

Frontend endorsement integration and system testing. No authentication or new dependencies.

# Task 12 - Final Submission

## Objective

Prepare the project documentation, verify the application, and assemble the submission demo.

## Task Decomposition

- [x] Document installation, MongoDB configuration, the API, and the demo.
- [x] Add a credential-free `backend/.env.example`.
- [x] Verify dependencies, database seeding, playback, filtering, and endorsement behavior.
- [x] Verify the production build, Git history, and ignored local files.
- [x] Record the demo and add the Google Drive link to the README.
- [x] Commit the final documentation and push it to GitHub.

The end-to-end check used Edge, Express, and an isolated local MongoDB replica set.
The existing sample dataset was seeded twice without duplicates. The production
build passed. The assignment's Part 2, Slide 30 contract, lecturer approval for
mock evidence, and full WCAG conformance remain unverified.

## Scope

Documentation, verification, and submission only. No new application features.
