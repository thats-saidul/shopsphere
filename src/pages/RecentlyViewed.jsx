import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, History, Trash2, X } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import ProductCard from "../components/ProductCard";
import ConfirmModal from "../components/ConfirmModal";

// "Just now" / "5 min ago" / "3 h ago" / "2 days ago"
const timeAgo = (iso) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;

  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
};

// Which group a date belongs to: "Today", "Yesterday" or "Earlier"
const dayGroup = (iso) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const time = new Date(iso).getTime();

  if (time >= startOfToday.getTime()) return "Today";
  if (time >= startOfToday.getTime() - 24 * 60 * 60 * 1000) return "Yesterday";
  return "Earlier";
};

function RecentlyViewed() {
  const { products, loading } = useProducts();
  const { viewed, removeViewed, clearViewed } = useRecentlyViewed();
  const [showClear, setShowClear] = useState(false);

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // Saved ids → full products (newest first). Deleted products are skipped
  const items = viewed
    .map((v) => ({ ...v, product: products.find((p) => p.id === v.id) }))
    .filter((item) => item.product);

  // Today / Yesterday / Earlier (empty groups are not shown)
  const groups = ["Today", "Yesterday", "Earlier"]
    .map((label) => ({
      label,
      items: items.filter((item) => dayGroup(item.viewedAt) === label),
    }))
    .filter((group) => group.items.length > 0);

  const handleClear = () => {
    clearViewed();
    setShowClear(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/20 text-dark dark:text-primary">
            <History size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Recently Viewed</h1>
            <p className="text-muted text-sm">
              {items.length} products you checked out lately
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <button
            onClick={() => setShowClear(true)}
            className="flex items-center gap-2 border border-danger text-danger hover:bg-danger hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Trash2 size={16} />
            Clear history
          </button>
        )}
      </div>

      {/* Empty */}
      {items.length === 0 && (
        <div className="bg-white rounded-xl border border-line p-10 text-center">
          <History size={40} className="mx-auto text-muted" />
          <h2 className="mt-3 text-lg font-semibold">Nothing here yet</h2>
          <p className="mt-1 text-sm text-muted">
            Products you open will show up here, so you can find them again.
          </p>
          <Link
            to="/products"
            className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2.5 rounded-lg transition"
          >
            Start shopping
          </Link>
        </div>
      )}

      {/* Groups */}
      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.label}>
            <h2 className="text-lg font-semibold mb-4">
              {group.label}
              <span className="ml-2 text-sm font-normal text-muted">
                {group.items.length}
              </span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {group.items.map(({ id, viewedAt, product }) => (
                <div key={id} className="flex flex-col gap-2">
                  <ProductCard product={product} />

                  {/* When it was viewed + remove from history */}
                  <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted">
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} />
                      Viewed {timeAgo(viewedAt).toLowerCase()}
                    </span>
                    <button
                      onClick={() => removeViewed(id)}
                      className="flex items-center gap-1 hover:text-danger transition"
                      title="Remove from history"
                    >
                      <X size={13} />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <ConfirmModal
        open={showClear}
        title="Clear your history?"
        message="All recently viewed products will be removed from this list."
        confirmLabel="Clear history"
        onConfirm={handleClear}
        onCancel={() => setShowClear(false)}
      />
    </div>
  );
}

export default RecentlyViewed;