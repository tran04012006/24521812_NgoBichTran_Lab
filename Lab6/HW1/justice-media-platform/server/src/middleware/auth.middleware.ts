import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { adminAuth } from "../config/firebase.js";

const publicMethods = new Set([
  "GET",
  "HEAD",
  "OPTIONS",
]);

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authorization = req.headers.authorization;

  const token = authorization
    ?.match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    res.setHeader("WWW-Authenticate", "Bearer");

    res.status(401).json({
      success: false,
      message: "Authentication required",
    });

    return;
  }

  try {
    const decodedToken =
      await adminAuth.verifyIdToken(token);

    req.user = decodedToken;
  } catch {
    res.setHeader(
      "WWW-Authenticate",
      'Bearer error="invalid_token"'
    );

    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });

    return;
  }

  next();
}

export function protectMutations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> | void {
  if (publicMethods.has(req.method)) {
    next();
    return;
  }

  return requireAuth(req, res, next);
}
