# #JusticeForHimassTanVuu Telemetry Reels Platform

Lab 5 · Homework 1 · Smart Software System (S3T), University of Information Technology (UIT, VNU-HCM)

**Student** — Ngo Bich Tran, 24521812

Browse a vertical feed of sample videos, inspect recoil telemetry, filter by player and tournament stage, and endorse individual reels.

## Features

- React 19 and Vite 7 render a CSS Scroll Snap feed. The visible video plays muted, and off-screen videos pause.
- The HUD shows FPS, vertical recoil in degrees, and sync offset in milliseconds. The CSS ticker can be paused and respects reduced-motion preferences.
- Player and stage filters combine during render. Changing filters uses the loaded data and sends no extra API requests.
- Express 5 and Mongoose 8 serve reel data and endorsements. A MongoDB transaction pairs an atomic `$inc` with a signature protected by the unique `(reelId, voterHash)` index.
- An anonymous identifier in `localStorage` enables duplicate detection after refresh. The count comes from the server.

## Setup

Use Node.js **22.12 or later**, npm, Git, a modern browser, and a MongoDB Atlas database. An internet connection is required for the hosted videos and Atlas. Endorsements require a MongoDB deployment that supports transactions, such as Atlas or a replica set.

```bash
git clone https://github.com/tran04012006/24521812_NgoBichTran_Lab.git
cd 24521812_NgoBichTran_Lab/Lab5/HW1/telemetry-reels
```

### Backend

From `telemetry-reels`, run the following in Git Bash:

```bash
cd backend
npm ci
cp .env.example .env
```

In PowerShell, use `Copy-Item .env.example .env` for the copy step. In `.env`, replace the marked values in `MONGODB_URI` with the Atlas driver connection string and keep `telemetry_reels` as the database name. Use a database user with read/write access and allow the connecting machine's public IP in the Atlas project. Keep `.env` private.

```bash
npm run seed
npm run dev
```

The backend listens on port `5000` by default and creates the required index before serving requests. The seed inserts four mock reels. Running it again preserves their counts and does not insert duplicates.

### Frontend

From `telemetry-reels` in a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open [the development site](http://localhost:5173). Vite forwards `/api` requests to the backend on port `5000`. Run `npm run build` in `frontend` to generate `frontend/dist/`. A production host must route `/api` to Express separately.

## REST API

| Method and path | Result |
| --- | --- |
| `GET /` | `200` with a server status message |
| `GET /api/v2/reels` | `200` with the reel array ordered by `_id`, or `500` if the query fails |
| `PATCH /api/v2/reels/:id/endorse` | `200` with `message`, `reelId`, and the updated `endorseCount` |

The reel array includes `_id`, player and tournament metadata, video and source URLs, `isMock`, `telemetry`, and `endorseCount`.

For `PATCH`, send `Content-Type: application/json` and a body such as `{"voterHash":"example-voter-id"}`. The route returns `400` for invalid input, `404` for a missing reel, `409` for a duplicate endorsement, or `500` for an unexpected error. A duplicate leaves the count unchanged.

## Demo and verification

The [40-second demo on Google Drive](https://drive.google.com/file/d/1ZqvNU1ZpLDpA241Kio-qgO0M85JMldGP/view?usp=drivesdk) shows playback, the HUD, combined filtering, and successful and duplicate endorsements.

1. Open the feed and scroll to another reel. Confirm that the old video pauses and the visible one starts.
2. Inspect the three HUD values. Pause and resume the ticker. With reduced motion enabled, the static values remain visible.
3. Select a player and a tournament stage. Check the result count and confirm in the Network panel that filtering sends no new reel request.
4. Endorse one reel. Check the count, refresh, and try the same reel again to demonstrate HTTP `409`.
5. Tab through the filter, ticker, and endorsement controls. Use Space or Enter to activate a focused button.

For concurrent requests on an isolated test database, send ten endorsements using the same voter ID and reel. The expected result is one `200`, nine `409`s, and a count increase of one. Ten distinct voter IDs should produce ten successful increments.

From `Lab5/HW1`, `git log --oneline -- .` lists only commits that touch this homework. `git ls-files -- telemetry-reels/backend/.env telemetry-reels/backend/.env.local telemetry-reels/frontend/dist telemetry-reels/frontend/node_modules telemetry-reels/backend/node_modules` should return no paths.

## Sources and limitations

- The feed uses the remote 60 fps Big Buck Bunny sample. Player labels, recoil values, and synchronization offsets are for demonstration. FPS is stored video metadata. The feed contains no authentic PUBG handcam footage, so confirm that the lecturer accepts simulated evidence. [Video source](https://github.com/chthomos/video-media-samples)
- The case timeline is recorded in [`backend/data/case.json`](backend/data/case.json). It follows KRAFTON's official announcement. [PUBG Asia Stars announcement](https://www.pubg.com/vi/news/11155?category=notice)
- Duplicate detection applies to the same browser-generated identifier. Clearing browser storage can create a different identity.
- Keyboard and reduced-motion behavior were tested. Full WCAG 2.2 AA conformance and the assignment's Part 2, Slide 30 contract remain unverified.

Development notes are in the [homework task checklist](../task_decomposition.md). This educational project does not declare a software license. The sample media retains its original license.
