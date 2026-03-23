import cron from "node-cron";
import { db, businessProfiles } from "@reviewiq/db";
import { reviewSyncQueue, reportQueue } from "../queues/review.queue.js";

// Every 15 minutes — sync reviews for all connected profiles
cron.schedule("*/15 * * * *", async () => {
  console.log("[cron] Triggering review sync for all profiles...");
  const profiles = await db
    .select({
      id: businessProfiles.id,
      accessToken: businessProfiles.accessToken,
      refreshToken: businessProfiles.refreshToken,
      gmbLocationId: businessProfiles.gmbLocationId,
    })
    .from(businessProfiles);

  let queued = 0;
  let skipped = 0;

  for (const p of profiles) {
    if (!p.accessToken || !p.refreshToken || !p.gmbLocationId) {
      skipped += 1;
      continue;
    }

    await reviewSyncQueue.add(
      "sync",
      { businessProfileId: p.id },
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
      }
    );
    queued += 1;
  }

  console.log(`[cron] Queued ${queued} profile(s), skipped ${skipped} profile(s) due missing GMB credentials`);
});

// Every Monday at 7:00 AM — generate weekly reports
cron.schedule("0 7 * * 1", async () => {
  console.log("[cron] Generating weekly reports...");
  const profiles = await db.select({ id: businessProfiles.id }).from(businessProfiles);
  for (const p of profiles) {
    await reportQueue.add("weekly-report", { businessProfileId: p.id }, {
      attempts: 2,
      backoff: { type: "fixed", delay: 10000 },
    });
  }
});

console.log("[cron] Schedulers initialized");
