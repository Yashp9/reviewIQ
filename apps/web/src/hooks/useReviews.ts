import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { reviewsApi } from "../api/reviews.api";
import { repliesApi, reportsApi, businessApi } from "../api/index";

export function useReviews() {
  return useQuery({ queryKey: ["reviews"], queryFn: reviewsApi.getAll });
}

export function useSyncReviews() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reviewsApi.sync,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
}

export function useGenerateReply() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: repliesApi.generate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
}

export function useApproveReply() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: repliesApi.approve,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
}

export function usePostReply() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: repliesApi.post,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews"] }),
  });
}

export function useReports() {
  return useQuery({ queryKey: ["reports"], queryFn: reportsApi.getAll });
}

export function useBusinessProfile() {
  return useQuery({ queryKey: ["profile"], queryFn: businessApi.getProfile });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: businessApi.updateProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["profile"] }),
  });
}
