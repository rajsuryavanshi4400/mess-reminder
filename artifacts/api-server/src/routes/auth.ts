import { Router } from "express";
import { clerkClient } from "@clerk/express";
import { requireAuth } from "../middlewares/auth";

const router = Router();

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile + role.
 * Role is determined server-side from email against ADMIN_EMAILS env var.
 * This is the single source of truth for roles — never trust client-side only.
 */
router.get("/me", requireAuth, async (req, res) => {
  const userId = req.userId!;

  const adminEmails = (process.env.ADMIN_EMAILS ?? "admin@gmail.com")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const adminIds = (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    const user = await clerkClient.users.getUser(userId);
    const primaryEmail =
      user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)
        ?.emailAddress ??
      user.emailAddresses[0]?.emailAddress ??
      "";

    const isAdmin =
      adminEmails.includes(primaryEmail.toLowerCase()) ||
      adminIds.includes(userId);

    res.json({
      userId,
      email: primaryEmail,
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      imageUrl: user.imageUrl ?? "",
      role: isAdmin ? "admin" : "user",
    });
  } catch {
    // Clerk client unavailable — fall back to ID-based admin check
    const isAdmin = adminIds.includes(userId);
    res.json({
      userId,
      email: "",
      firstName: "",
      lastName: "",
      imageUrl: "",
      role: isAdmin ? "admin" : "user",
    });
  }
});

export default router;
