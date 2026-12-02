import { ChevronLeft, ChevronRight } from "lucide-react";

// Builds the list of page buttons, e.g. [1, "...", 4, 5, 6, "...", 10]
function getPageNumbers(current, total) {
  // Few pages: just show all of them
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");

  pages.push(total);
  return pages;
}

// page: current page (starts from 1)
// totalItems + pageSize: used for the "Showing 1–6 of 10" text
function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  // Only one page → no need for pagination
  if (totalPages <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  const btnBase =
    "min-w-9 h-9 px-2 flex items-center justify-center rounded-lg border text-sm transition";

  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-sm text-muted">
        Showing <span className="font-medium">{from}</span>–
        <span className="font-medium">{to}</span> of{" "}
        <span className="font-medium">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5">
        {/* Previous */}
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          title="Previous page"
          className={`${btnBase} border-line hover:border-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-line`}
        >
          <ChevronLeft size={16} />
        </button>

        {/* Page numbers */}
        {getPageNumbers(page, totalPages).map((p, index) =>
          p === "..." ? (
            <span key={`dots-${index}`} className="px-1 text-muted">
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? "page" : undefined}
              className={`${btnBase} ${
                p === page
                  ? "bg-primary border-primary text-dark font-semibold"
                  : "border-line hover:border-dark"
              }`}
            >
              {p}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          title="Next page"
          className={`${btnBase} border-line hover:border-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-line`}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Pagination;