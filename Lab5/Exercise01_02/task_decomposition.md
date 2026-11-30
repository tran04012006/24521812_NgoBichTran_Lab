# Task Decomposition

## Task 1 – Project Initialization & Basic Setup

Task 1
├── 1.1. Initialize project
│   ├── Create Exercise01_02 folder
│   ├── Initialize Vite project
│   ├── Install React 19
│   └── Install dependencies
│
├── 1.2. Organize project structure
│   ├── Create components folder
│   ├── Create context folder
│   ├── Create reducers folder
│   └── Create data folder
│
├── 1.3. Implement basic application
│   ├── Configure main.jsx
│   ├── Implement App.jsx
│   ├── Configure index.css
│   └── Implement App.css
│
└── 1.4. Verification
    ├── Verify React version
    ├── Run development server
    ├── Verify production build
    └── Commit changes

## Task 2 – Pure useReducer Implementation

Task 2
├── 2.1. Define application state
│   ├── Define initial theme
│   ├── Define initial active tab
│   └── Define action types
│
├── 2.2. Implement pure reducer
│   ├── Implement TOGGLE_THEME
│   ├── Implement SET_ACTIVE_TAB
│   ├── Handle unknown actions
│   └── Ensure state immutability
│
├── 2.3. Integrate useReducer
│   ├── Import appReducer
│   ├── Initialize useReducer
│   └── Display current application state
│
└── 2.4. Verification
    ├── Verify initial state
    ├── Verify state transitions
    ├── Verify reducer purity
    └── Commit changes
## Task 3 – Split Context Implementation

Task 3
├── 3.1. Create separate contexts
│   ├── Create AppStateContext
│   └── Create AppDispatchContext
│
├── 3.2. Implement AppProvider
│   ├── Import appReducer
│   ├── Import initialState
│   ├── Initialize useReducer
│   └── Implement nested context providers
│
├── 3.3. Create application components
│   ├── Create Header
│   ├── Create ThemeToggle
│   ├── Create TabNavigation
│   └── Create StatePreview
│
├── 3.4. Integrate Split Context
│   ├── Wrap App with AppProvider
│   ├── Remove useReducer from App.jsx
│   ├── Connect state-reading components
│   └── Connect dispatch-only components
│
└── 3.5. Verification
    ├── Verify context state updates
    ├── Verify dispatch actions
    ├── Verify component separation
    ├── Verify production build
    └── Commit changes
Task 4
├── 4.1. Implement theme management
│   ├── Read theme from AppStateContext
│   ├── Create ThemeSync component
│   ├── Synchronize theme using useEffect
│   └── Keep reducer free of side effects
│
├── 4.2. Implement theme styling
│   ├── Define dark theme CSS variables
│   ├── Define light theme CSS variables
│   ├── Replace hardcoded colors
│   └── Style interactive components
│
├── 4.3. Implement active tab management
│   ├── Read activeTab from AppStateContext
│   ├── Create TabContent component
│   ├── Render Reels content
│   └── Render Evidence content
│
├── 4.4. Fix legacy bugs
│   ├── Verify className attributes
│   ├── Verify dataset.theme assignment
│   └── Verify reducer purity
│
└── 4.5. Verification
    ├── Test light and dark themes
    ├── Test active tab switching
    ├── Verify independent state transitions
    ├── Verify lint and production build
    └── Commit changes
Task 5
├── 5.1. Prepare evidence data
│   ├── Create clips.js
│   ├── Define unique _id for each clip
│   └── Define clip information
│
├── 5.2. Implement evidence components
│   ├── Create EvidenceCard
│   ├── Create EvidenceGrid
│   └── Use stable React keys
│
├── 5.3. Implement zero-effect pagination
│   ├── Initialize array state with useState([])
│   ├── Define current page state
│   ├── Define pageSize
│   ├── Derive totalPages
│   ├── Derive startIdx
│   └── Derive visibleItems using slice()
│
├── 5.4. Implement pagination controls
│   ├── Previous button
│   ├── Next button
│   ├── Page indicator
│   └── Handle pagination boundaries
│
├── 5.5. Integration and styling
│   ├── Integrate EvidenceGrid into TabContent
│   ├── Style evidence cards
│   ├── Style pagination controls
│   └── Support existing application themes
│
└── 5.6. Verification
    ├── Verify pagination results
    ├── Verify empty array handling
    ├── Verify stable React keys
    ├── Verify no pagination useEffect
    ├── Verify production build
    └── Commit changes
# Task Decomposition

## Task 6 – Responsive Container Queries

Task 6
├── 6.1. Implement container architecture
│   ├── Configure app-content container
│   ├── Configure evidence-container
│   ├── Define container names
│   └── Set container-type to inline-size
│
├── 6.2. Implement responsive layouts
│   ├── Implement single-column evidence grid
│   ├── Implement two-column evidence grid
│   ├── Implement three-column evidence grid
│   └── Replace grid media queries with container queries
│
├── 6.3. Improve viewport layout
│   ├── Use 100dvh
│   ├── Remove rigid height constraints
│   └── Prevent horizontal overflow
│
├── 6.4. Improve interactive controls
│   ├── Ensure minimum 44x44px touch targets
│   ├── Implement responsive pagination
│   └── Preserve keyboard focus indicators
│
└── 6.5. Verification
    ├── Test narrow containers
    ├── Test medium containers
    ├── Test wide containers
    ├── Verify dark and light themes
    ├── Verify pagination functionality
    ├── Verify production build
    └── Commit changes
Task 7
├── 7.1. Verify Exercise 0.1
│   ├── Verify pure appReducer
│   ├── Verify state immutability
│   ├── Verify AppStateContext
│   ├── Verify AppDispatchContext
│   ├── Verify AppProvider
│   ├── Verify theme synchronization
│   └── Verify active tab management
│
├── 7.2. Verify Exercise 0.2
│   ├── Verify array initialization
│   ├── Verify derived pagination values
│   ├── Verify zero-effect pagination
│   ├── Verify stable React keys
│   ├── Verify pagination boundaries
│   ├── Verify CSS Container Queries
│   ├── Verify dynamic viewport height
│   └── Verify 44x44px touch targets
│
├── 7.3. Final cleanup
│   ├── Remove unused Vite assets
│   ├── Remove unused imports
│   ├── Check browser console
│   └── Review project structure
│
├── 7.4. Finalize documentation
│   ├── Update README.md
│   ├── Document completed requirements
│   ├── Document installation instructions
│   └── Document verification procedures
│
└── 7.5. Final verification and submission
    ├── Verify React 19
    ├── Run ESLint
    ├── Run production build
    ├── Preview production application
    ├── Create final Git commit
    ├── Verify more than 10 commits
    └── Push project to GitHub
└── EXERCISE 1.1: Vertical Reels
    Task 3: Verify Sprint 1
│
├── 3.1. Verify React 19
│
├── 3.2. Verify dashboard functionality
│   ├── Light and dark themes
│   ├── Evidence pagination
│   └── Responsive container queries
│
├── 3.3. Verify rendering optimization
│   ├── Install React Developer Tools
│   ├── Enable render-reason recording
│   ├── Record page changes
│   ├── Inspect EvidenceGrid renders
│   └── Confirm ThemeToggle does not render
│
└── 3.4. Verify production build and Git history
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