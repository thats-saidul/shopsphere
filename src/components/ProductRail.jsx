import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./ProductCard";

// A titled row of product cards that scrolls sideways.
// icon: a lucide icon, action: extra element on the right (e.g. a Clear button)
function ProductRail({ icon: Icon, title, subtitle, action, products }) {
  const rowRef = useRef(null);

  // Scroll by about one screen of cards (dir: -1 = left, 1 = right)
  const scroll = (dir) => {
    const row = rowRef.current;
    if (row)
      row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: "smooth" });
  };

  // Nothing to show → no empty section
  if (products.length === 0) return null;

  return (
    <section className="mb-8">
      {/* Title row */}
      <div className="flex items-end justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          {Icon && (
            <div className="p-2 rounded-lg bg-primary/20 text-dark dark:text-primary shrink-0">
              <Icon size={18} />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">{title}</h2>
            {subtitle && (
              <p className="text-sm text-muted truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {action}
          <button
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="hidden sm:flex p-2 bg-white border border-line hover:border-dark rounded-lg transition"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="hidden sm:flex p-2 bg-white border border-line hover:border-dark rounded-lg transition"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Cards: swipe on mobile, arrows on bigger screens */}
      <div
        ref={rowRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 [scrollbar-thin]"
      >
        {products.map((product) => (
          <div key={product.id} className="w-60 shrink-0 snap-start">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default ProductRail;