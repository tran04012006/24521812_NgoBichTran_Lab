import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const { apiKey, authDomain, projectId } = firebaseConfig;
let auth = null;
let firebaseError = "";

if (![apiKey, authDomain, projectId].every((value) => value?.trim())) {
  firebaseError =
    "Set VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, and VITE_FIREBASE_PROJECT_ID in frontend/.env.";
} else {
  try {
    auth = getAuth(initializeApp(firebaseConfig));
  } catch (error) {
    firebaseError = error.message;
  }
}

const googleProvider = new GoogleAuthProvider();

export { auth, firebaseError, googleProvider };