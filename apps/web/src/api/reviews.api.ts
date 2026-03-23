import { api } from "../lib/axios";
import type { Review } from "../types";

export const reviewsApi = {
  getAll: () => api.get<Review[]>("/reviews").then((r) => r.data),
  sync: () => api.post("/reviews/sync").then((r) => r.data),
};
