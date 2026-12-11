import { initializeApp } from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),

  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),

  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),

  appId:
    import.meta.env.VITE_FIREBASE_APP_ID?.trim()
};

export const firebaseConfigured = Object.values(firebaseConfig).every(Boolean);

export const auth = firebaseConfigured
  ? getAuth(initializeApp(firebaseConfig))
  : null;

export const googleProvider =
  new GoogleAuthProvider();
