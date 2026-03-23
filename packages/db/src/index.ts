import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.js";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
export const db = drizzle(client, { schema });

export { users, type User } from "./schema/users.js";
export { businessProfiles, type BusinessProfile } from "./schema/business-profiles.js";
export { reviews, type Review } from "./schema/reviews.js";
export { aiReplies, sentimentEnum, reports, subscriptions, planEnum, subStatusEnum } from "./schema/other.js";
