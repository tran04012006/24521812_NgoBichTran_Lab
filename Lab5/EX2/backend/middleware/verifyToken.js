import adminAuth from "../config/firebaseAdmin.js";

export async function verifyToken(
  req,
  res,
  next
) {
  try {
    const authorization =
      req.headers.authorization;

    if (
      !authorization ||
      !authorization.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const token = authorization.slice(7);

    const decodedToken =
      await adminAuth.verifyIdToken(token);

    req.user = decodedToken;

    next();
  } catch {
    return res.status(401).json({
      message: "Invalid Firebase ID token"
    });
  }
}