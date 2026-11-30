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