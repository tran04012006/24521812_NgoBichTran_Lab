import * as Sentry from "@sentry/react";

const SENTRY_ENABLED = Boolean(
  import.meta.env.VITE_SENTRY_DSN
);

export function trackPageView() {
  if (!SENTRY_ENABLED) {
    return;
  }

  const params = new URLSearchParams(
    window.location.search
  );

  const isMatchday = params.get("matchday") === "true";

  const metricName = isMatchday
    ? "matchday.page_view"
    : "dashboard.page_view";

  Sentry.metrics.count(metricName, 1, {
    attributes: {
      page_type: isMatchday ? "matchday" : "dashboard",
    },
  });
}
