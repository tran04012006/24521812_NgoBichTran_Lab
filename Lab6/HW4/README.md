# Football Dashboard

A responsive football analytics dashboard built with
React 19 and Vite.

The application provides league standings, team performance
statistics, relegation analysis and fan reactions.

## Live Demo

Production URL: `YOUR_VERCEL_URL` (add after deployment)

## Features

- Football league standings
- Sorting by points, goal difference and goals scored
- Consecutive losing streak tracking
- Relegation gap calculation
- Fan reactions
- Responsive dark interface
- Sentry error and performance monitoring
- Custom dashboard and matchday telemetry

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite | Build tooling |
| JavaScript | Application logic |
| CSS | Responsive styling |
| Sentry | Error and performance monitoring |
| Vitest | Unit testing |
| Playwright | Browser testing |
| axe-core | Automated accessibility checks |
| Lighthouse CI | Accessibility audit |
| ESLint | Code quality |
| GitHub Actions | CI/CD |
| Vercel | Production hosting |

## Architecture

```text
src/
├── main.jsx
├── App.jsx
├── data.js
├── utils.js
├── utils.test.js
├── instrument.js
├── telemetry.js
├── styles.css
└── test/
    └── setup.js

tests/
└── dashboard.spec.js

.github/
└── workflows/
    └── ci.yml
```

### Architecture Responsibilities

- `main.jsx`: Application entry point.
- `App.jsx`: Dashboard components and UI.
- `data.js`: Mock football data.
- `utils.js`: Football calculations.
- `utils.test.js`: Unit tests.
- `instrument.js`: Sentry initialization.
- `telemetry.js`: Custom page-view events.
- `styles.css`: Responsive styling.

## Installation

Requirements:

- Node.js 22 or a compatible version.
- npm.

Clone the repository and enter the project folder:

```bash
git clone https://github.com/tran04012006/24521812_NgoBichTran_Lab.git
cd 24521812_NgoBichTran_Lab/Lab6/HW4
```

Install dependencies:

```bash
npm ci
```

Create `.env.local` from the template:

```env
VITE_SENTRY_DSN=YOUR_SENTRY_DSN
VITE_APP_ENV=development
```

Start the development server:

```bash
npm run dev
```

## Testing

Run ESLint:

```bash
npm run lint
```

Run unit tests:

```bash
npm run test
```

Run browser tests:

```bash
npx playwright install chromium
npm run test:e2e
```

Build production files:

```bash
npm run build
```

Run the Lighthouse accessibility audit (requires a production build):

```bash
npm run lighthouse
```

## Telemetry

Sentry is used for:

- Application error monitoring.
- Browser performance tracing.
- Core Web Vitals monitoring (LCP, INP, CLS).
- Custom dashboard page-view events.
- Matchday page-view events.

Custom events:

- `dashboard.page_view`
- `matchday.page_view`

Matchday tracking is activated through:

```plaintext
/?matchday=true
```

## Deployment

The application is deployed using Vercel.

Build command:

```bash
npm run build
```

Output directory:

```plaintext
dist
```

Environment variables (set in Vercel → Project Settings → Environment Variables):

- `VITE_SENTRY_DSN`: your Sentry DSN.
- `VITE_APP_ENV`: `production`.

Vite exposes `VITE_` variables to browser code, so never put
private secrets in them.

## Security and Privacy

- No backend credentials are stored in frontend code.
- Sentry default personal data collection is disabled (`sendDefaultPii: false`).
- Environment files are excluded from Git.
- Football statistics are illustrative mock data.

## Accessibility

The interface targets WCAG 2.2 AA principles: semantic tables and
headings, labelled controls, keyboard-reachable sorting and
sufficient colour contrast. Automated checks (axe-core and Lighthouse)
support this, but they do not by themselves prove full WCAG 2.2 AA
conformance; manual review is still required.

## AI Failure Audit

See [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md).

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
