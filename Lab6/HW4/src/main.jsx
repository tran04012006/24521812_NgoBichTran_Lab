// Initialize Sentry before importing the application.
import "./instrument";

import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import { trackPageView } from "./telemetry";

import "./styles.css";

// Track the current page visit.
trackPageView();

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <App />
);
