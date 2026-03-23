import { Worker, type ConnectionOptions } from "bullmq";
import { redis } from "../config/redis.js";
import { db, reviews, reports, businessProfiles, users } from "@reviewiq/db";
import { eq, gte, and } from "drizzle-orm";
import { generateWeeklySummary } from "../services/claude.service.js";
import { sendWeeklyReport } from "../services/email.service.js";

const redisConnection = redis as unknown as ConnectionOptions;

export const reportWorker = new Worker(
  "report",
  async (job) => {
    const { businessProfileId } = job.data;

    const [profile] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.id, businessProfileId));

    if (!profile) return;

    const [owner] = await db
      .select()
      .from(users)
      .where(eq(users.id, profile.userId));

    // Get reviews from the past 7 days
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weekReviews = await db
      .select()
      .from(reviews)
      .where(
        and(
          eq(reviews.businessProfileId, businessProfileId),
          gte(reviews.createdAt, weekAgo)
        )
      );

    if (weekReviews.length === 0) return;

    const avgRating =
      weekReviews.reduce((s, r) => s + r.starRating, 0) / weekReviews.length;

    const reviewsWithText = weekReviews
      .filter((r) => r.reviewText)
      .map((r) => ({ text: r.reviewText!, rating: r.starRating }));

    const { topPraise, topComplaints } = reviewsWithText.length
      ? await generateWeeklySummary(profile.businessName, reviewsWithText)
      : { topPraise: "", topComplaints: "" };

    const repliedCount = weekReviews.filter((r) => r.status === "posted").length;
    const replyRate = Math.round((repliedCount / weekReviews.length) * 100);

    const weekStart = weekAgo.toISOString().split("T")[0];

    // Get previous report for comparison
    const [prevReport] = await db
      .select()
      .from(reports)
      .where(eq(reports.businessProfileId, businessProfileId));

    const [savedReport] = await db
      .insert(reports)
      .values({
        businessProfileId,
        weekStart,
        totalReviews: weekReviews.length,
        avgRating,
        prevAvgRating: prevReport?.avgRating ?? null,
        replyRate,
        topPraise,
        topComplaints,
      })
      .returning();

    // Send email
    const ratingDelta = prevReport?.avgRating
      ? (avgRating - prevReport.avgRating).toFixed(1)
      : null;

    const reportHtml = `
      <h2>Your Weekly Review Report — ${profile.businessName}</h2>
      <p><strong>Week of ${weekStart}</strong></p>
      <ul>
        <li>New reviews: ${weekReviews.length}</li>
        <li>Average rating: ${avgRating.toFixed(1)}★${ratingDelta ? ` (${Number(ratingDelta) >= 0 ? "+" : ""}${ratingDelta} vs last week)` : ""}</li>
        <li>Reply rate: ${replyRate}%</li>
      </ul>
      ${topPraise ? `<h3>What customers loved</h3><p>${topPraise}</p>` : ""}
      ${topComplaints ? `<h3>What needs attention</h3><p>${topComplaints}</p>` : ""}
      <a href="${process.env.WEB_URL}/reports">View full report</a>
    `;

    await sendWeeklyReport(owner.email, profile.businessName, reportHtml);

    console.log(`[report] Generated weekly report for ${profile.businessName}`);
  },
  { connection: redisConnection, concurrency: 2 }
);

reportWorker.on("failed", (job, err) => {
  console.error(`report job ${job?.id} failed:`, err.message);
});
