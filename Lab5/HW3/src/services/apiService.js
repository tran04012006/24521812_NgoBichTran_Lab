import { getIdToken } from "./authService.js";

export async function authenticatedFetch(url, options = {}) {
  const destination = new URL(url, window.location.href);

  if (destination.origin !== window.location.origin) {
    throw new Error("Authenticated requests must use the application origin");
  }

  const token = await getIdToken();
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(destination, { ...options, headers });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = typeof data?.error === "string"
      ? data.error
      : `API request failed: ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export function getAuthenticatedUser() {
  return authenticatedFetch("/api/auth/me");
}
