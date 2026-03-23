import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { db, businessProfiles } from "@reviewiq/db";
import { eq } from "drizzle-orm";
import type { AuthRequest } from "../middleware/auth.middleware.js";

export const businessRoutes: Router = Router();

businessRoutes.use(authMiddleware);

businessRoutes.get("/profile", async (req: AuthRequest, res, next) => {
  try {
    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));
    res.json(profile ?? null);
  } catch (err) {
    next(err);
  }
});

businessRoutes.patch("/profile", async (req: AuthRequest, res, next) => {
  try {
    const { businessName, tonePreference, autoPostEnabled, city, category } = req.body;
    const [updated] = await db
      .update(businessProfiles)
      .set({ businessName, tonePreference, autoPostEnabled, city, category })
      .where(eq(businessProfiles.userId, req.userId!))
      .returning();
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
