Exercise 1.2
│
├── Task 1: Project Planning
│   └── 1.1. Create task_decomposition.md
│
├── Task 2: Upgrade Dependencies
│   ├── 2.1. Upgrade Express to version 5
│   ├── 2.2. Upgrade Mongoose to version 8
│   └── 2.3. Ensure frontend uses React 19
│
├── Task 3: Eliminate Fatal Crashes
│   ├── 3.1. Remove obsolete database connection options
│   ├── 3.2. Replace legacy database callbacks with async/await
│   └── 3.3. Update asynchronous error handling
│
Task 4: Correct Reel Schema
│
├── 4.1. Replace legacy likes field
│   ├── Remove likes: String
│   └── Add endorsements: Number
│
├── 4.2. Define schema constraints
│   ├── Default value: 0
│   └── Minimum value: 0
│
└── 4.3. Database compatibility
    └── Migrate existing likes data if necessary
Task 5: Implement Atomic Endorsement API
│
├── 5.1. Implement endorsement endpoint
│   ├── Define PATCH /:id/endorse
│   └── Extract reel ID from request
│
├── 5.2. Implement atomic update
│   ├── Use findByIdAndUpdate()
│   ├── Apply $inc: { endorsements: 1 }
│   └── Return updated document
│
└── 5.3. Handle API responses
    ├── 200: Endorsement successful
    ├── 400: Invalid reel ID
    ├── 404: Reel not found
    └── 500: Internal server error
Task 6: Verify Mandatory Requirements
│
├── 6.1. Verify Dependencies
│   ├── Express 5
│   ├── Mongoose 8
│   └── React 19
│
├── 6.2. Verify Backend Startup
│   ├── MongoDB connection
│   └── Express server
│
├── 6.3. Verify Endorsement API
│   ├── Create a test reel
│   ├── Verify default endorsements
│   ├── Verify single increment
│   ├── Verify invalid ID
│   └── Verify missing reel
│
├── 6.4. Verify Concurrency
│   ├── Send 100 concurrent requests
│   ├── Retrieve final endorsement count
│   └── Compare actual and expected results
│
└── 6.5. Verify Git History
    └── Confirm more than 10 commits
├── Task 7: Finalize Backend Compatibility
│   └── Match required atomic update options
Task 8: Viewport Layout
│
├── 8.1. Configure viewport
│   ├── Preserve 100dvh
│   └── Prevent outer page scrolling
│
├── 8.2. Configure vertical feed
│   ├── Enable vertical scrolling
│   ├── Preserve scroll-snap-type: y mandatory
│   └── Ensure each ReelCard occupies one feed viewport
│
├── 8.3. Correct video sizing
│   ├── Apply object-fit: cover
│   └── Prevent video overflow
│
└── 8.4. Verification
    ├── Verify viewport height
    ├── Verify vertical scroll snapping
    └── Verify responsive video sizing
Task 9 — Auto-Play Lifecycle 
Task 10: Zero-Dependency UI
│
├── 10.1. Native CSS Marquee
│   ├── Add marquee container
│   ├── Display scrolling announcement
│   ├── Implement CSS @keyframes
│   └── Support reduced-motion preferences
│
├── 10.2. Semantic Accessible Buttons
│   ├── Preserve native HTML button
│   ├── Define accessible name
│   ├── Configure minimum touch target
│   └── Implement keyboard focus indicator
│
└── 10.3. Verification
    ├── Verify marquee animation
    ├── Verify keyboard accessibility
    ├── Verify zero additional dependencies
    └── Verify production build
Task 11: Final Verification
│
├── 11 .1. Verify Dependencies
│   ├── Verify React 19
│   └── Verify zero additional UI dependencies
│
├── 11.2. Verify Viewport Layout
│   ├── Verify 100dvh
│   ├── Verify vertical scroll snapping
│   └── Verify object-fit: cover
│
├── 11.3. Verify Auto-Play Lifecycle
│   ├── Verify automatic playback
│   ├── Verify 75% visibility threshold
│   ├── Verify offscreen pause
│   └── Stress test rapid scrolling
│
├── 11.4. Verify Zero-Dependency UI
│   ├── Verify CSS marquee
│   ├── Verify animation pause
│   ├── Verify keyboard accessibility
│   └── Verify reduced motion
│
├── 11.5. Verify Production Build
│
└── 11.6. Verify Git History