import { pgTable, uuid, text, boolean, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { reviews } from "./reviews.js";
import { businessProfiles } from "./business-profiles.js";
import { users } from "./users.js";

// ── AI Replies ────────────────────────────────────────────
export const sentimentEnum = pgEnum("sentiment", ["positive", "neutral", "negative"]);

export const aiReplies = pgTable("ai_replies", {
  id: uuid("id").primaryKey().defaultRandom(),
  reviewId: uuid("review_id").notNull().references(() => reviews.id, { onDelete: "cascade" }),
  replyText: text("reply_text").notNull(),
  sentiment: sentimentEnum("sentiment"),
  sentimentTags: text("sentiment_tags"),   // comma-separated: "food_quality,wait_time"
  isPosted: boolean("is_posted").default(false),
  isApproved: boolean("is_approved").default(false),
  postedAt: timestamp("posted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Reports ───────────────────────────────────────────────
export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  businessProfileId: uuid("business_profile_id").notNull().references(() => businessProfiles.id, { onDelete: "cascade" }),
  weekStart: text("week_start").notNull(),   // ISO date string "2026-03-17"
  totalReviews: integer("total_reviews").default(0),
  avgRating: real("avg_rating"),
  prevAvgRating: real("prev_avg_rating"),
  replyRate: integer("reply_rate"),          // percentage 0-100
  topPraise: text("top_praise"),
  topComplaints: text("top_complaints"),
  pdfUrl: text("pdf_url"),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

// ── Subscriptions ─────────────────────────────────────────
export const planEnum = pgEnum("plan", ["starter", "growth", "pro"]);
export const subStatusEnum = pgEnum("sub_status", ["active", "cancelled", "past_due", "trialing"]);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  plan: planEnum("plan").notNull(),
  status: subStatusEnum("status").default("trialing").notNull(),
  razorpaySubId: text("razorpay_sub_id"),
  razorpayCustomerId: text("razorpay_customer_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── Competitor Snapshots ──────────────────────────────────
export const competitorSnapshots = pgTable("competitor_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  businessProfileId: uuid("business_profile_id").notNull().references(() => businessProfiles.id, { onDelete: "cascade" }),
  competitorName: text("competitor_name").notNull(),
  competitorGmbId: text("competitor_gmb_id"),
  rating: real("rating"),
  reviewCount: integer("review_count"),
  topThemes: text("top_themes"),
  capturedAt: timestamp("captured_at").defaultNow().notNull(),
});

export type AiReply = typeof aiReplies.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type CompetitorSnapshot = typeof competitorSnapshots.$inferSelect;
