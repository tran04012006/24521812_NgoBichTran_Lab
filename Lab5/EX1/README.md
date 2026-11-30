Lab 5 — Handcam Reels & Atomic Endorsement API
1. Overview
This project implements a vertical Reels interface and an atomic endorsement API using React 19, Express 5, Mongoose 8 and MongoDB.
- Exercise 1.1: 60fps Vertical Reels & IntersectionObserver.
- Exercise 1.2: Express 5 & Mongoose 8 Atomic $inc.
The project focuses on responsive scrolling, automatic video playback, browser-native UI controls and concurrency-safe endorsement updates.
2. Technology Stack
Technology	Purpose
React 19	Frontend components and lifecycle management
Vite	Frontend development and build
Express 5	REST API and asynchronous error handling
Mongoose 8	MongoDB schema and database operations
MongoDB	Reel data and endorsement persistence
IntersectionObserver	Visibility-based video playback
Native CSS	Responsive layout, scroll snapping and marquee
Git	Version control


3. Exercise 1.1 — Vertical Reels
Viewport Layout
- Use 100dvh for the application viewport.
- Enable scroll-snap-type: y mandatory in the vertical feed.
- Align each reel using scroll-snap-align: start.
- Use object-fit: cover to fill the video display area.
Auto-Play Lifecycle
Each ReelCard uses useRef, useEffect and IntersectionObserver with a threshold of 0.75.
- Play a video when at least 75% of its card is visible.
- Pause the video when visibility falls below 75%.
- Catch rejected video.play() promises.
- Disconnect the observer and pause the video during cleanup.
Muted inline playback helps satisfy browser autoplay policies. Actual frame rate depends on the source video, browser and hardware; 60fps has not been independently benchmarked.
Zero-Dependency UI
- Native CSS marquee using @keyframes.
- Native pause checkbox and keyboard focus indicators.
- Support for prefers-reduced-motion.
- Semantic HTML buttons instead of React Ticker or Material UI v4.
4. Exercise 1.2 — Atomic Endorsement API
Modern Database Connection
Legacy Mongoose callbacks and obsolete connection flags are replaced with modern async/await operations.
await mongoose.connect(process.env.MONGO_URI);
Schema Correction
The legacy string likes field is replaced with a numeric endorsement counter.
endorsements: {
    type: Number,
    default: 0,
    min: 0
}
Existing legacy database records may require migration separately.
Atomic Concurrency Guard
The dedicated endorsement endpoint increments the counter using a single atomic MongoDB operation:
const updated = await Reel.findByIdAndUpdate(
    req.params.id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
);
This avoids lost increments caused by concurrent read-modify-write operations. runValidators enables supported update validators, but does not validate $inc itself. The increment is fixed at positive one.
5. Project Structure
EX1/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   └── Reel.js
│   ├── routes/
│   │   └── reels.js
│   ├── tests/
│   │   └── endorsement.test.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── App.jsx
│   │   │   ├── ReelCard.jsx
│   │   │   └── index.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── package.json
├── PROJECT_RULE.md
├── task_decomposition.md
└── README.md
6. Installation and Usage
Prerequisites
- Node.js compatible with the installed Vite and Express versions.
- npm.
- A running MongoDB instance or MongoDB Atlas database.
Clone the Repository
git clone https://github.com/tran04012006/24521812_NgoBichTran_Lab.git
cd 24521812_NgoBichTran_Lab/Lab5/EX1
Start Backend
From Lab5/EX1:
cd backend
npm install
Create or configure a local backend/.env file:
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/reels
Replace the example URI with your actual database connection string. Do not commit credentials or .env files to Git.
npm run dev
Expected backend address: http://localhost:5000.
Start Frontend
Open a second terminal in Lab5/EX1:
cd frontend
npm install
npm run dev
Open the URL printed by Vite (typically http://localhost:5173). The frontend expects the backend on port 5000.
7. REST API
Base URL: http://localhost:5000/api/v2/reels
Method	Endpoint	Description
GET	/api/v2/reels	Retrieve all reels
GET	/api/v2/reels/:id	Retrieve one reel
POST	/api/v2/reels	Create a reel
PATCH	/api/v2/reels/:id	Update a reel
DELETE	/api/v2/reels/:id	Delete a reel
PATCH	/api/v2/reels/:id/endorse	Atomically increment endorsements


Create a Test Reel
Send POST /api/v2/reels with Content-Type: application/json:
{
    "title": "Test Reel",
    "description": "Demonstration video",
    "videoUrl": "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
}
The sample video is for demonstration only, not verified Handcam evidence. Create at least three reels with playable video URLs for scrolling tests.
Endorse a Reel
Send PATCH /api/v2/reels/:id/endorse using the actual reel ID. No request body is required.
Status	Meaning
200	Updated reel returned
400	Invalid reel ID
404	Reel not found
500	Unexpected server error


The endorsement button is disabled in the Exercise 1.1 frontend; connecting it to the API is a separate Sprint 2 requirement.
8. Testing and Verification
Backend Concurrency Test
Keep the backend running and execute from backend/:
node tests/endorsement.test.js
The script creates a temporary reel, verifies the default counter, tests single endorsements and error responses, sends 100 concurrent PATCH requests and checks the final count. It then attempts to remove its test record.

Expected results (not measured results):
Metric	Expected
Initial endorsements	1
Concurrent requests	100
Successful requests	100
Failed requests	0
Final endorsements	101
Lost updates	0


Frontend Verification
Open Chrome DevTools and verify the following:
- [ ] React and React DOM use version 19.
- [ ] Application fits the viewport and snaps vertically.
- [ ] Video elements use object-fit: cover.
- [ ] Visible video plays automatically when permitted by the browser.
- [ ] Offscreen videos pause after observer notifications.
- [ ] Rapid scrolling does not leave background videos playing.
- [ ] Native marquee moves and can be paused.
- [ ] Reduced-motion preferences are respected.
- [ ] Keyboard focus indicators are visible.
- [ ] Production build succeeds.
Inspect playback states in the browser console:
console.table(
    Array.from(document.querySelectorAll("video"))
        .map((video, index) => ({
            reel: index + 1,
            paused: video.paused,
            currentTime: video.currentTime
        }))
);
Production Build
From frontend/:
npm run build
Verify Git History
From Lab5/EX1:
git log --oneline -- .
git rev-list --count HEAD -- .
Project rule: more than 10 meaningful commits. Verify the actual history rather than creating empty commits.
9. Project Rules
1. Make more than 10 meaningful Git commits.
2. Create task_decomposition.md before implementation.
3. Implement mandatory requirements only.
4. Provide complete source files for each implementation task.
5. Use React 19.
10. Implementation Status
The Exercise 1.2 backend requirements were confirmed in the GitHub source. Exercise 1.1 documentation describes the implementation supplied in Tasks 4–7. Local build, playback, database and concurrency test results must be verified before claiming successful completion.

Sprint 1 is maintained separately in Lab5/Exercise01_02. Sprint 2 frontend endorsement integration is outside this README's implementation scope.
Author
- Ngo Bich Tran
- Student ID: 24521812
- University of Information Technology (UIT)