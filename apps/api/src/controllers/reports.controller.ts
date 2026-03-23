import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { db, reports, businessProfiles } from "@reviewiq/db";
import { eq, desc } from "drizzle-orm";
import { reportQueue } from "../queues/review.queue.js";

export async function getReports(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [profile] = await db.select().from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));

    if (!profile) return res.status(404).json({ error: "No profile" });

    const rows = await db
      .select()
      .from(reports)
      .where(eq(reports.businessProfileId, profile.id))
      .orderBy(desc(reports.generatedAt));

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function generateReport(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [profile] = await db.select().from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));

    if (!profile) return res.status(404).json({ error: "No profile" });

    await reportQueue.add("manual-report", { businessProfileId: profile.id });
    res.json({ message: "Report generation queued" });
  } catch (err) {
    next(err);
  }
}
