import type { Request, Response, NextFunction } from "express";
import { getAuth, clerkClient } from "@clerk/express";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "admin@gmail.com")
    .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

function getAdminIds(): string[] {
  return (process.env.ADMIN_USER_IDS ?? "")
    .split(",").map((s) => s.trim()).filter(Boolean);
}

export async function resolveRole(userId: string): Promise<"admin" | "user"> {
  if (getAdminIds().includes(userId)) return "admin";

  try {
    const user = await clerkClient.users.getUser(userId);
    const email =
      user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
        ?.emailAddress ??
      user.emailAddresses[0]?.emailAddress ??
      "";
    if (getAdminEmails().includes(email.toLowerCase())) return "admin";
  } catch { /* Clerk unavailable */ }

  return "user";
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = getAuth(req);
  const userId = (auth?.sessionClaims?.userId as string | undefined) || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const role = await resolveRole(userId);
  if (role !== "admin") {
    res.status(403).json({ error: "Forbidden: admin access required" });
    return;
  }

  req.userId = userId;
  next();
}
