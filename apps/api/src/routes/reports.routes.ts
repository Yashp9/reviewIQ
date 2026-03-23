import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { getReports, generateReport } from "../controllers/reports.controller.js";

export const reportRoutes: Router = Router();

reportRoutes.use(authMiddleware);

reportRoutes.get("/", getReports);
reportRoutes.post("/generate", generateReport);
