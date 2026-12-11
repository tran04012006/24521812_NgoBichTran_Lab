import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export function initializeFirebaseAdmin() {
  const existingApp = getApps().find((app) => app.name === "[DEFAULT]");

  if (existingApp) {
    return existingApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are missing");
  }

  const app = initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId
  });

  console.log("Firebase Admin initialized");

  return app;
}

export function getFirebaseAdminAuth() {
  return getAuth(getApp());
}
