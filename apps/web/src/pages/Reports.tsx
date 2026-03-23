import { useReports } from "../hooks/useReviews";
import { useMutation } from "@tanstack/react-query";
import { reportsApi } from "../api/index";
import { FileText, Download } from "lucide-react";

export default function Reports() {
  const { data: reports = [], isLoading, refetch } = useReports();
  const generate = useMutation({
    mutationFn: reportsApi.generate,
    onSuccess: () => refetch(),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Reports</h1>
        <button
          onClick={() => generate.mutate()}
          disabled={generate.isPending}
          className="px-4 py-2 text-sm bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors"
        >
          {generate.isPending ? "Generating..." : "Generate report"}
        </button>
      </div>

      {isLoading && <p className="text-sm text-gray-400">Loading reports...</p>}

      <div className="space-y-3">
        {reports.map((report) => (
          <div key={report.id} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <FileText size={16} className="text-brand-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Week of {report.weekStart}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {report.totalReviews} reviews · {report.avgRating?.toFixed(1)}★ avg
                    {report.prevAvgRating && (
                      <span className={report.avgRating! >= report.prevAvgRating ? " text-green-500" : " text-red-400"}>
                        {" "}({report.avgRating! >= report.prevAvgRating ? "+" : ""}
                        {(report.avgRating! - report.prevAvgRating).toFixed(1)} vs last week)
                      </span>
                    )}
                  </p>
                </div>
              </div>
              {report.pdfUrl && (
                <a
                  href={report.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs text-brand-600 hover:underline"
                >
                  <Download size={12} />
                  PDF
                </a>
              )}
            </div>

            {(report.topPraise || report.topComplaints) && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {report.topPraise && (
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-xs font-medium text-green-700 mb-1">Top praise</p>
                    <p className="text-xs text-green-800">{report.topPraise}</p>
                  </div>
                )}
                {report.topComplaints && (
                  <div className="bg-red-50 rounded-lg p-3">
                    <p className="text-xs font-medium text-red-600 mb-1">Top complaints</p>
                    <p className="text-xs text-red-700">{report.topComplaints}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {!isLoading && reports.length === 0 && (
          <p className="text-sm text-gray-400">No reports yet. Generate your first one above.</p>
        )}
      </div>
    </div>
  );
}
