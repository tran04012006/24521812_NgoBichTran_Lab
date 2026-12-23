import * as Sentry from "@sentry/react";

const sentryDsn = import.meta.env.VITE_SENTRY_DSN;

const environment =
  import.meta.env.VITE_APP_ENV || import.meta.env.MODE;

if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,

    environment,

    integrations: [
      Sentry.browserTracingIntegration(),
    ],

    tracesSampleRate:
      environment === "production" ? 0.2 : 1.0,

    sendDefaultPii: false,
  });
}
