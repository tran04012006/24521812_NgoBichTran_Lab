import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
  type Unsubscribe,
} from "firebase/auth";

import { auth, googleProvider } from "./firebase";

export async function loginWithGoogle(): Promise<User> {
  const result = await signInWithPopup(
    auth,
    googleProvider
  );

  return result.user;
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuthChanges(
  callback: (user: User | null) => void
): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

export async function getIdToken(): Promise<string> {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required");
  }

  return user.getIdToken();
}
