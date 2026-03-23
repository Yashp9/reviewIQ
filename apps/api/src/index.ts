import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try multiple possible paths for .env file
const possibleEnvPaths = [
  path.resolve(__dirname, "../../.env"),  // From src/
  path.resolve(__dirname, "../../../.env"), // From apps/api/
  path.resolve(process.cwd(), ".env"),      // From CWD
];

for (const envPath of possibleEnvPaths) {
  if (fs.existsSync(envPath)) {
    config({ path: envPath });
    console.log(`Loaded .env from: ${envPath}`);
    break;
  }
}

import express from "express";
import cors from "cors";
import helmet from "helmet";
import passport from "passport";
import { validateEnv } from "./config/env.js";
import { errorMiddleware } from "./middleware/error.middleware.js";

async function main() {
  // Validate environment variables FIRST
  validateEnv();

  // Then initialize passport with environment variables
  const { initializePassport } = await import("./lib/passport.js");
  initializePassport();

  // Import other dependencies
  const { authRoutes } = await import("./routes/auth.routes.js");
  const { reviewRoutes } = await import("./routes/reviews.routes.js");
  const { replyRoutes } = await import("./routes/replies.routes.js");
  const { reportRoutes } = await import("./routes/reports.routes.js");
  const { businessRoutes } = await import("./routes/business.routes.js");

  // Import workers and schedulers
  await import("./schedulers/cron.js");
  await import("./workers/review-sync.worker.js");
  await import("./workers/ai-reply.worker.js");
  await import("./workers/report.worker.js");

  const app = express();
  const PORT = process.env.API_PORT ?? 4000;

  app.use(helmet());
  app.use(cors({ origin: process.env.WEB_URL, credentials: true }));
  app.use(express.json());
  app.use(passport.initialize());

  app.use("/auth", authRoutes);
  app.use("/business", businessRoutes);
  app.use("/reviews", reviewRoutes);
  app.use("/replies", replyRoutes);
  app.use("/reports", reportRoutes);

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use(errorMiddleware);

  app.listen(PORT, () => {
    console.log(`ReviewIQ API running on http://localhost:${PORT}`);
  });
}

main().catch(err => {
  console.error("Failed to start the application:", err);
  process.exit(1);
});
