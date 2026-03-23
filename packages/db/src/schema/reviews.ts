import { pgTable, uuid, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { businessProfiles } from "./business-profiles.js";

export const reviewStatusEnum = pgEnum("review_status", ["pending", "approved", "posted", "ignored"]);
export const platformEnum = pgEnum("platform", ["google", "zomato", "justdial"]);

export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  businessProfileId: uuid("business_profile_id").notNull().references(() => businessProfiles.id, { onDelete: "cascade" }),
  googleReviewId: text("google_review_id").unique(),
  platform: platformEnum("platform").default("google").notNull(),
  reviewerName: text("reviewer_name"),
  starRating: integer("star_rating").notNull(),
  reviewText: text("review_text"),
  status: reviewStatusEnum("status").default("pending").notNull(),
  reviewDate: timestamp("review_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
