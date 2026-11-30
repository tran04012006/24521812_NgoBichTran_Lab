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
├── Task 4: Correct Reel Schema
│   ├── 4.1. Replace legacy likes with numeric endorsements
│   ├── 4.2. Define default value as 0 and minimum as 0
│   └── 4.3. Migrate existing likes data if necessary
│
├── Task 5: Implement Atomic Endorsement API
│   ├── 5.1. Implement PATCH /api/v2/reels/:id/endorse
│   ├── 5.2. Apply findByIdAndUpdate with atomic $inc
│   └── 5.3. Handle successful updates and missing reels
│
└── Task 6: Verify Mandatory Requirements
    ├── 6.1. Verify backend startup
    ├── 6.2. Verify endorsement API
    └── 6.3. Verify concurrent endorsement requests