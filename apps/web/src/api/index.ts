import { api } from "../lib/axios";
import type { AiReply, Report, BusinessProfile } from "../types";

export const repliesApi = {
  generate: (reviewId: string) =>
    api.post<AiReply>(`/replies/${reviewId}/generate`).then((r) => r.data),
  approve: (replyId: string) =>
    api.patch<AiReply>(`/replies/${replyId}/approve`).then((r) => r.data),
  post: (replyId: string) =>
    api.post<AiReply>(`/replies/${replyId}/post`).then((r) => r.data),
};

export const reportsApi = {
  getAll: () => api.get<Report[]>("/reports").then((r) => r.data),
  generate: () => api.post("/reports/generate").then((r) => r.data),
};

export const businessApi = {
  getProfile: () => api.get<BusinessProfile>("/business/profile").then((r) => r.data),
  updateProfile: (data: Partial<BusinessProfile>) =>
    api.patch<BusinessProfile>("/business/profile", data).then((r) => r.data),
};

export const authApi = {
  loginUrl: `${import.meta.env.VITE_API_URL ?? "/api"}/auth/google`,
};
