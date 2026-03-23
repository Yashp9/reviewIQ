import { pgTable, uuid, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { users } from "./users.js";

export const businessProfiles = pgTable("business_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  gmbAccountId: text("gmb_account_id"),
  gmbLocationId: text("gmb_location_id"),
  businessName: text("business_name").notNull(),
  category: text("category"),
  city: text("city"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tonePreference: text("tone_preference").default("friendly"),
  autoPostEnabled: boolean("auto_post_enabled").default(false),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BusinessProfile = typeof businessProfiles.$inferSelect;
export type NewBusinessProfile = typeof businessProfiles.$inferInsert;
