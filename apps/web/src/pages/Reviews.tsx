import { useState } from "react";
import { useReviews, useGenerateReply, useApproveReply, usePostReply } from "../hooks/useReviews";
import { Star, Zap, CheckCircle, Send } from "lucide-react";
import type { Review, ReviewStatus } from "../types";

const STATUS_BADGE: Record<ReviewStatus, string> = {
  pending:  "bg-amber-50 text-amber-700",
  approved: "bg-blue-50 text-blue-700",
  posted:   "bg-green-50 text-green-700",
  ignored:  "bg-gray-100 text-gray-500",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={13}
          className={i < rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}
        />
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const [expanded, setExpanded] = useState(false);
  const generate = useGenerateReply();
  const approve  = useApproveReply();
  const post     = usePostReply();

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-900">{review.reviewerName ?? "Anonymous"}</p>
          <StarRating rating={review.starRating} />
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[review.status]}`}>
          {review.status}
        </span>
      </div>

      {review.reviewText && (
        <p className="text-sm text-gray-600">{review.reviewText}</p>
      )}

      {/* AI reply */}
      {review.aiReply && (
        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 border border-gray-100">
          <p className="text-xs text-brand-600 font-medium mb-1">AI reply</p>
          {review.aiReply.replyText}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        {!review.aiReply && (
          <button
            onClick={() => generate.mutate(review.id)}
            disabled={generate.isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors"
          >
            <Zap size={12} />
            Generate reply
          </button>
        )}
        {review.aiReply && !review.aiReply.isApproved && (
          <button
            onClick={() => approve.mutate(review.aiReply!.id)}
            disabled={approve.isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            <CheckCircle size={12} />
            Approve
          </button>
        )}
        {review.aiReply?.isApproved && !review.aiReply.isPosted && (
          <button
            onClick={() => post.mutate(review.aiReply!.id)}
            disabled={post.isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
          >
            <Send size={12} />
            Post to Google
          </button>
        )}
      </div>
    </div>
  );
}

export default function Reviews() {
  const { data: reviews = [], isLoading } = useReviews();
  const [filter, setFilter] = useState<ReviewStatus | "all">("all");

  const filtered = filter === "all" ? reviews : reviews.filter((r) => r.status === filter);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-gray-900">Reviews</h1>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(["all", "pending", "approved", "posted"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
              filter === f
                ? "bg-brand-500 text-white"
                : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"
            }`}
          >
            {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-sm text-gray-400">Loading reviews...</p>}

      <div className="space-y-3">
        {filtered.map((r) => <ReviewCard key={r.id} review={r} />)}
        {!isLoading && filtered.length === 0 && (
          <p className="text-sm text-gray-400">No reviews found.</p>
        )}
      </div>
    </div>
  );
}
