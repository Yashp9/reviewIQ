import { RefreshCw } from "lucide-react";
import { useSyncReviews } from "../../hooks/useReviews";
import { useBusinessProfile } from "../../hooks/useReviews";

export default function Topbar() {
  const { data: profile } = useBusinessProfile();
  const sync = useSyncReviews();

  return (
    <header className="h-14 bg-white border-b border-gray-100 px-6 flex items-center justify-between shrink-0">
      <span className="text-sm text-gray-500">
        {profile?.businessName ?? "Loading..."}
      </span>
      <button
        onClick={() => sync.mutate()}
        disabled={sync.isPending}
        className="flex items-center gap-2 px-3 py-1.5 text-sm bg-brand-500 text-white rounded-lg hover:bg-brand-600 disabled:opacity-50 transition-colors"
      >
        <RefreshCw size={14} className={sync.isPending ? "animate-spin" : ""} />
        {sync.isPending ? "Syncing..." : "Sync Reviews"}
      </button>
    </header>
  );
}
