import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

// Extend Express Request to include userId
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/**
 * Middleware that requires a valid Clerk session.
 * Sets req.userId for downstream route handlers.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || "";
  const cookieHeader = req.headers.cookie || "";
  const auth = getAuth(req);
  const userId = (auth?.sessionClaims?.userId as string | undefined) || auth?.userId;
  if (!userId) {
    // Log missing auth for easier debugging
    console.warn(
      {
        path: req.path,
        ip: req.ip,
        method: req.method,
        authHeaderLen: authHeader.length,
        authHeaderStart: authHeader.substring(0, 50),
        cookieLen: cookieHeader.length,
        auth: JSON.stringify({ sessionClaims: auth?.sessionClaims, userId: auth?.userId, sessionId: auth?.sessionId, orgId: auth?.orgId }),
      },
      "Unauthorized request - missing Clerk session"
    );
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
}
