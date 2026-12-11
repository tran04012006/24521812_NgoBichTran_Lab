import { getFirebaseAdminAuth } from "../config/firebaseAdmin.js";

export async function verifyFirebaseToken(req, res, next) {
  const match = req.get("Authorization")?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Firebase ID token is required"
    });
  }

  let decodedToken;

  try {
    decodedToken = await getFirebaseAdminAuth().verifyIdToken(match[1]);
  } catch {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Invalid or expired Firebase ID token"
    });
  }

  req.user = {
    uid: decodedToken.uid,
    name: decodedToken.name || "User",
    email: decodedToken.email || null
  };

  return next();
}
