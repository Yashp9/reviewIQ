import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  generateReply,
  approveReply,
  postReply,
} from "../controllers/replies.controller.js";

export const replyRoutes: Router = Router();

replyRoutes.use(authMiddleware);

replyRoutes.post("/:reviewId/generate", generateReply);
replyRoutes.patch("/:replyId/approve", approveReply);
replyRoutes.post("/:replyId/post", postReply);
