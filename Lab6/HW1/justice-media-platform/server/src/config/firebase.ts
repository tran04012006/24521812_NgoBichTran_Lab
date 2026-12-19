import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "./env.js";

const projectId = env.FIREBASE_PROJECT_ID;
const clientEmail = env.FIREBASE_CLIENT_EMAIL;
const privateKey = env.FIREBASE_PRIVATE_KEY;

// ID token verification uses Google's public keys and the expected project ID.
const firebaseApp = initializeApp(
  clientEmail && privateKey
    ? { projectId, credential: cert({ projectId, clientEmail, privateKey }) }
    : { projectId }
);

export const adminAuth = getAuth(firebaseApp);
