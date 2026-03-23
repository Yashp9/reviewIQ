import { Worker, type ConnectionOptions } from "bullmq";
import { redis } from "../config/redis.js";
import { db, reviews, aiReplies, businessProfiles } from "@reviewiq/db";
import { eq } from "drizzle-orm";
import { generateReply } from "../services/claude.service.js";
import { sendLowStarAlert } from "../services/email.service.js";

const redisConnection = redis as unknown as ConnectionOptions;

export const aiReplyWorker = new Worker(
  "ai-reply",
  async (job) => {
    const { reviewId, businessProfileId } = job.data;

    const [review] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, reviewId));

    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.id, businessProfileId));

    if (!review || !profile) return;

    const { reply, sentiment, sentimentTags } = await generateReply(
      review.reviewText ?? "",
      review.reviewerName ?? "Customer",
      profile.businessName,
      profile.tonePreference ?? "friendly"
    );

    await db.insert(aiReplies).values({
      reviewId,
      replyText: reply,
      sentiment,
      sentimentTags: sentimentTags.join(","),
      isPosted: false,
      isApproved: profile.autoPostEnabled ?? false,
    });

    if (review.starRating <= 2) {
      await sendLowStarAlert(profile, review, reply);
    }
  },
  { connection: redisConnection, concurrency: 3 }
);

aiReplyWorker.on("failed", (job, err) => {
  console.error(`ai-reply job ${job?.id} failed:`, err.message);
});
