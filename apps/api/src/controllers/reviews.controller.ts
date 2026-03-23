import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { db, reviews, businessProfiles, aiReplies } from "@reviewiq/db";
import { eq, desc } from "drizzle-orm";
import { reviewSyncQueue } from "../queues/review.queue.js";

export async function getReviews(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));

    if (!profile) return res.status(404).json({ error: "No business profile found" });

    const rows = await db
      .select()
      .from(reviews)
      .where(eq(reviews.businessProfileId, profile.id))
      .orderBy(desc(reviews.createdAt));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function triggerSync(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));

    if (!profile) return res.status(404).json({ error: "No business profile" });

    await reviewSyncQueue.add("manual-sync", { businessProfileId: profile.id });
    res.json({ message: "Sync triggered" });
  } catch (err) {
    next(err);
  }
}
