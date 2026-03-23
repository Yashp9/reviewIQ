import type { Request, Response, NextFunction } from "express";
import { redis } from "../config/redis.js";

export function rateLimit(maxRequests: number, windowSeconds: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip ?? "unknown";
    const key = `ratelimit:${ip}`;

    const current = await redis.incr(key);
    if (current === 1) await redis.expire(key, windowSeconds);

    if (current > maxRequests) {
      return res.status(429).json({ error: "Too many requests" });
    }
    next();
  };
}
