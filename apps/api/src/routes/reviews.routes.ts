import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  getReviews,
  triggerSync,
} from "../controllers/reviews.controller.js";

export const reviewRoutes: Router = Router();

reviewRoutes.use(authMiddleware);

reviewRoutes.get("/", getReviews);
reviewRoutes.post("/sync", triggerSync);
