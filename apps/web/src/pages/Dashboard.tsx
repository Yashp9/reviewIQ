import { useReviews, useReports } from "../hooks/useReviews";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import type { Sentiment } from "../types";

const SENTIMENT_COLOR: Record<Sentiment, string> = {
  positive: "#22c55e",
  neutral:  "#f59e0b",
  negative: "#ef4444",
};

export default function Dashboard() {
  const { data: reviews = [] } = useReviews();
  const { data: reports = [] } = useReports();

  const total   = reviews.length;
  const pending = reviews.filter((r) => r.status === "pending").length;
  const posted  = reviews.filter((r) => r.status === "posted").length;
  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.starRating, 0) / reviews.length).toFixed(1)
    : "—";

  const sentimentData = (["positive", "neutral", "negative"] as Sentiment[]).map((s) => ({
    name: s,
    count: reviews.filter((r) => r.aiReply?.sentiment === s).length,
  }));

  const latestReport = reports[0];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total reviews", value: total },
          { label: "Pending replies", value: pending },
          { label: "Replies posted", value: posted },
          { label: "Avg rating", value: avgRating },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className="text-2xl font-semibold text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Sentiment chart */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-sm font-medium text-gray-700 mb-4">Sentiment breakdown</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={sentimentData} barSize={48}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {sentimentData.map((entry) => (
                <Cell key={entry.name} fill={SENTIMENT_COLOR[entry.name as Sentiment]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Latest report snippet */}
      {latestReport && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
          <h2 className="text-sm font-medium text-gray-700">
            Latest weekly report — {latestReport.weekStart}
          </h2>
          {latestReport.topPraise && (
            <div>
              <p className="text-xs text-green-600 font-medium mb-0.5">Top praise</p>
              <p className="text-sm text-gray-600">{latestReport.topPraise}</p>
            </div>
          )}
          {latestReport.topComplaints && (
            <div>
              <p className="text-xs text-red-500 font-medium mb-0.5">Top complaints</p>
              <p className="text-sm text-gray-600">{latestReport.topComplaints}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
