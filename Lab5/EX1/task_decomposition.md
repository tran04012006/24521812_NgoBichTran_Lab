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
└── EXERCISE 1.1: Vertical Reels
    │
    ├── Task 4: Fix Existing Frontend
    │   ├── Create missing main.jsx
    │   ├── Correct ReelCard import path
    │   └── Import existing stylesheets
    │
    ├── Task 5: Viewport Layout
    │   ├── Ensure 100dvh viewport
    │   ├── Preserve mandatory vertical scroll snapping
    │   └── Change video object-fit to cover
    │
    ├── Task 6: Auto-Play Lifecycle
    │   ├── Add containerRef
    │   ├── Add videoRef
    │   ├── Implement IntersectionObserver
    │   ├── Set threshold to 0.75
    │   ├── Play visible video
    │   ├── Pause offscreen video
    │   └── Clean up observer on unmount
    │
    ├── Task 7: Zero-Dependency UI
    │   ├── Implement native CSS marquee
    │   ├── Use CSS @keyframes
    │   ├── Preserve semantic buttons
    │   └── Verify keyboard accessibility
    │
    └── Task 8: Final Verification
        ├── Verify React 19
        ├── Verify production build
        ├── Verify vertical scrolling
        ├── Verify rapid-scroll auto-pause
        ├── Verify native marquee
        └── Verify Git history

## Implementation Constraints

- Do not rebuild AppProvider.jsx.
- Do not introduce unnecessary contexts.
- Preserve existing zero-effect pagination.
- Preserve existing responsive container queries.
- Do not create a new React project.
- Do not add React Ticker or Material UI.
- Do not modify the Exercise 1.2 backend.
- Do not implement Sprint 2 features.