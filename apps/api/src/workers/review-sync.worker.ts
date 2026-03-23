import { Worker, type ConnectionOptions } from "bullmq";
import { redis } from "../config/redis.js";
import { db, reviews, businessProfiles } from "@reviewiq/db";
import { eq } from "drizzle-orm";
import { fetchGMBReviews } from "../services/google.service.js";
import { aiReplyQueue } from "../queues/review.queue.js";

const redisConnection = redis as unknown as ConnectionOptions;

export const reviewSyncWorker = new Worker(
  "review-sync",
  async (job) => {
    const { businessProfileId } = job.data;

    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.id, businessProfileId));

    if (!profile?.accessToken || !profile?.refreshToken || !profile?.gmbLocationId) {
      console.log(
        `Skipping sync for ${businessProfileId} — missing GMB credentials (accessToken=${!!profile?.accessToken}, refreshToken=${!!profile?.refreshToken}, locationId=${!!profile?.gmbLocationId})`
      );
      return;
    }

    const gmbReviews = await fetchGMBReviews(
      profile.accessToken,
      profile.refreshToken,
      profile.gmbLocationId
    );

    for (const r of gmbReviews) {
      const existing = await db
        .select()
        .from(reviews)
        .where(eq(reviews.googleReviewId, r.reviewId));

      if (existing.length > 0) continue;

      const [newReview] = await db
        .insert(reviews)
        .values({
          businessProfileId,
          googleReviewId: r.reviewId,
          reviewerName: r.reviewer?.displayName ?? "Anonymous",
          starRating: r.starRating === "FIVE" ? 5
            : r.starRating === "FOUR" ? 4
            : r.starRating === "THREE" ? 3
            : r.starRating === "TWO" ? 2
            : 1,
          reviewText: r.comment ?? "",
          reviewDate: new Date(r.createTime),
          status: "pending",
        })
        .returning();

      await aiReplyQueue.add("generate-reply", {
        reviewId: newReview.id,
        businessProfileId,
      });
    }

    await db
      .update(businessProfiles)
      .set({ lastSyncedAt: new Date() })
      .where(eq(businessProfiles.id, businessProfileId));
  },
  { connection: redisConnection, concurrency: 5 }
);

reviewSyncWorker.on("failed", (job, err) => {
  console.error(`review-sync job ${job?.id} failed:`, err.message);
});
