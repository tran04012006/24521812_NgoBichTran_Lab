import { auth } from "../config/firebase.js";

const apiUrl = (
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:5000/api/v2"
).replace(/\/+$/, "");

export async function apiRequest(endpoint, options = {}) {
  const user = auth?.currentUser;
  if (!user) throw new Error("Authentication required.");

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
  if (options.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${apiUrl}${endpoint}`, { ...options, headers });
  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    throw new Error(data?.message || `API request failed (HTTP ${response.status}).`);
  }

  return data;
}