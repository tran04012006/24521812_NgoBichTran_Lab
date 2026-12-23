# Task 2 – Telemetry & Sentry RUM Tracking

## Objective
Integrate Sentry into the existing Football Dashboard
to monitor application errors, performance and traffic.

## 1. Sentry Installation
- Install @sentry/react.
- Configure Sentry initialization.
- Load instrumentation before React imports.
- Configure environment variables.

## 2. Real User Monitoring
- Enable browserTracingIntegration().
- Monitor Largest Contentful Paint (LCP).
- Monitor Interaction to Next Paint (INP).
- Monitor Cumulative Layout Shift (CLS).

## 3. Custom Telemetry
- Track dashboard.page_view.
- Track matchday.page_view.
- Detect matchday traffic using ?matchday=true.
- Add page_type attributes to metrics.

## 4. Privacy and Configuration
- Set sendDefaultPii to false.
- Configure production trace sampling to 0.2.
- Configure development trace sampling to 1.0.
- Keep the Sentry DSN in environment variables.

## 5. Quality Assurance
- Verify Sentry initialization.
- Verify custom telemetry.
- Run npm run build.
- Check Sentry dashboard for incoming events.

## Technology
- React 19
- Vite
- JavaScript
- @sentry/react

## Exclusions
- No backend changes.
- No unnecessary dependencies.
- No personal user information collection.
