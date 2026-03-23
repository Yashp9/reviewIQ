export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface BusinessProfile {
  id: string;
  userId: string;
  businessName: string;
  city?: string;
  category?: string;
  tonePreference: string;
  autoPostEnabled: boolean;
  lastSyncedAt?: string;
}

export type ReviewStatus = "pending" | "approved" | "posted" | "ignored";
export type Platform = "google" | "zomato" | "justdial";
export type Sentiment = "positive" | "neutral" | "negative";

export interface Review {
  id: string;
  businessProfileId: string;
  googleReviewId?: string;
  platform: Platform;
  reviewerName?: string;
  starRating: number;
  reviewText?: string;
  status: ReviewStatus;
  reviewDate?: string;
  createdAt: string;
  aiReply?: AiReply;
}

export interface AiReply {
  id: string;
  reviewId: string;
  replyText: string;
  sentiment?: Sentiment;
  sentimentTags?: string;
  isPosted: boolean;
  isApproved: boolean;
  postedAt?: string;
  createdAt: string;
}

export interface Report {
  id: string;
  businessProfileId: string;
  weekStart: string;
  totalReviews?: number;
  avgRating?: number;
  prevAvgRating?: number;
  replyRate?: number;
  topPraise?: string;
  topComplaints?: string;
  pdfUrl?: string;
  generatedAt: string;
}

export type Plan = "starter" | "growth" | "pro";
