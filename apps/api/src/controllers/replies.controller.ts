import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { db, reviews, aiReplies, businessProfiles } from "@reviewiq/db";
import { eq } from "drizzle-orm";
import { generateReply } from "../services/claude.service.js";
import { postGMBReply } from "../services/google.service.js";

export async function generateReplyHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { reviewId } = req.params;

    const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId));
    const [profile] = await db.select().from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));

    if (!review || !profile) return res.status(404).json({ error: "Not found" });

    const { reply, sentiment, sentimentTags } = await generateReply(
      review.reviewText ?? "",
      review.reviewerName ?? "Customer",
      profile.businessName,
      profile.tonePreference ?? "friendly"
    );

    const [saved] = await db.insert(aiReplies).values({
      reviewId,
      replyText: reply,
      sentiment,
      sentimentTags: sentimentTags.join(","),
    }).returning();

    res.json(saved);
  } catch (err) {
    next(err);
  }
}

export async function approveReply(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [updated] = await db
      .update(aiReplies)
      .set({ isApproved: true })
      .where(eq(aiReplies.id, req.params.replyId))
      .returning();
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function postReply(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const [reply] = await db.select().from(aiReplies)
      .where(eq(aiReplies.id, req.params.replyId));
    const [review] = await db.select().from(reviews)
      .where(eq(reviews.id, reply.reviewId));
    const [profile] = await db.select().from(businessProfiles)
      .where(eq(businessProfiles.userId, req.userId!));

    if (!reply || !review || !profile) return res.status(404).json({ error: "Not found" });

    await postGMBReply(
      profile.accessToken!,
      profile.refreshToken!,
      profile.gmbLocationId!,
      review.googleReviewId!,
      reply.replyText
    );

    const [updated] = await db
      .update(aiReplies)
      .set({ isPosted: true, postedAt: new Date() })
      .where(eq(aiReplies.id, reply.id))
      .returning();

    await db.update(reviews).set({ status: "posted" }).where(eq(reviews.id, review.id));

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export { generateReplyHandler as generateReply };
