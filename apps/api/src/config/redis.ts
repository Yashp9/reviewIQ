import { Redis as IORedis } from "ioredis";

export const redis = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null, // required by BullMQ
  enableReadyCheck: false,
});

redis.on("error", (err: Error) => console.error("Redis error:", err));
redis.on("connect", () => console.log("Redis connected"));
