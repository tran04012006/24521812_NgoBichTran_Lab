import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";

import {
  auth,
  googleProvider
} from "../config/firebase.js";

function requireAuth() {
  if (!auth) {
    throw new Error("Firebase Authentication is not configured");
  }

  return auth;
}

export async function loginWithGoogle() {
  const result = await signInWithPopup(
    requireAuth(),
    googleProvider
  );

  return result.user;
}

export async function logout() {
  await signOut(requireAuth());
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(requireAuth(), callback);
}

export async function getIdToken() {
  const user = auth?.currentUser;

  if (!user) {
    throw new Error("User is not authenticated");
  }

  return user.getIdToken();
}
