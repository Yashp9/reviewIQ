import { Queue, type ConnectionOptions } from "bullmq";
import { redis } from "../config/redis.js";

// Explicit cast to avoid ioredis version mismatch across pnpm dependency instances
const redisConnection = redis as unknown as ConnectionOptions;

export const reviewSyncQueue = new Queue("review-sync", { connection: redisConnection });
export const aiReplyQueue = new Queue("ai-reply", { connection: redisConnection });
export const reportQueue = new Queue("report", { connection: redisConnection });
