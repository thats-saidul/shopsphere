import { Link, useSearchParams } from "react-router-dom";
import { Plus, X } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductCard from "../components/ProductCard";
import RecommendedSection from "../components/RecommendedSection";

// Sort options. "default" means no sorting (keep the list order)
const sortOptions = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Rating: High to Low" },
];

// A compare function for each sort option
const sorters = {
  "price-asc": (a, b) => Number(a.price) - Number(b.price),
  "price-desc": (a, b) => Number(b.price) - Number(a.price),
  "rating-desc": (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
};

function Products() {
  const { products, loading, error } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read the filters from the URL
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const searchLabel = (searchParams.get("search") || "").trim();
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "default";
  const minInput = searchParams.get("minPrice") || "";
  const maxInput = searchParams.get("maxPrice") || "";

  // Empty (or 0) means "no limit"
  const min = Number(minInput) || 0;
  const max = Number(maxInput) || Infinity;
  const invalidRange = max !== Infinity && min > max;

  // Changes one URL param and keeps the others
  const updateParam = (key, value, defaultValue) => {
    const params = new URLSearchParams(searchParams);
    if (value === defaultValue) {
      params.delete(key); // no need to keep default values in the URL
    } else {
      params.set(key, value);
    }
    setSearchParams(params, { replace: true });
  };

  // Is any filter active? (search is not counted, it lives in the topbar)
  const hasFilters =
    category !== "all" || sort !== "default" || minInput || maxInput;

  // Clears category, sort and price, but keeps the search text
  const resetFilters = () => {
    const params = new URLSearchParams();
    const currentSearch = searchParams.get("search");
    if (currentSearch) params.set("search", currentSearch);
    setSearchParams(params, { replace: true });
  };

  // Unique category list from the products
  const categories = [...new Set(products.map((p) => p.category))];

  // Lowest and highest price, used as input hints
  const prices = products.map((p) => Number(p.price));
  const lowest = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const highest = prices.length ? Math.ceil(Math.max(...prices)) : 0;

  // 1. Filter: search + category + price range
  const filtered = products.filter(
    (p) =>
      (p.title.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)) &&
      (category === "all" || p.category === category) &&
      Number(p.price) >= min &&
      Number(p.price) <= max
  );

  // 2. Sort: sort a copy, because sort() changes the original array
  const visible = sorters[sort] ? [...filtered].sort(sorters[sort]) : filtered;

  return (
    <div>
      {/* Header: title + Add Product button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          {!loading && (
            <p className="text-muted text-sm">{visible.length} products</p>
          )}
        </div>

        <Link
          to="/products/add"
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2.5 rounded-lg transition"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* Suggestions: hidden while searching, so the results come first */}
      {!loading && !searchLabel && products.length > 0 && (
        <>
          <RecommendedSection />
          <h2 className="text-lg font-semibold mb-4">All products</h2>
        </>
      )}

      {/* Active search */}
      {searchLabel && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Showing results for</span>
          <span className="inline-flex items-center gap-1.5 bg-primary/20 text-dark dark:text-primary font-medium px-3 py-1 rounded-full">
            {`"${searchLabel}"`}
            <button
              onClick={() => updateParam("search", "", "")}
              aria-label="Clear search"
              className="hover:opacity-70"
            >
              <X size={14} />
            </button>
          </span>
        </div>
      )}

      {/* Filter bar */}
      {!loading && products.length > 0 && (
        <div className="mb-6 space-y-4">
          {/* Row 1: category chips + sort */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {["all", ...categories].map((c) => (
                <button
                  key={c}
                  onClick={() => updateParam("category", c, "all")}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border capitalize transition ${
                    category === c
                      ? "bg-primary border-primary text-dark"
                      : "bg-white border-line hover:border-dark"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(e) => updateParam("sort", e.target.value, "default")}
              className="border border-line rounded-lg px-3 py-2 bg-white outline-none focus:border-primary"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {/* Row 2: price range + reset */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted">Price</span>

            <input
              type="number"
              min="0"
              placeholder={`Min $${lowest}`}
              value={minInput}
              onChange={(e) => updateParam("minPrice", e.target.value, "")}
              className="w-28 border border-line rounded-lg px-3 py-2 bg-white outline-none focus:border-primary"
            />
            <span className="text-muted">to</span>
            <input
              type="number"
              min="0"
              placeholder={`Max $${highest}`}
              value={maxInput}
              onChange={(e) => updateParam("maxPrice", e.target.value, "")}
              className="w-28 border border-line rounded-lg px-3 py-2 bg-white outline-none focus:border-primary"
            />

            {hasFilters && (
              <button
                onClick={resetFilters}
                className="text-sm text-danger hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          {invalidRange && (
            <p className="text-sm text-danger">
              Min price is higher than max price.
            </p>
          )}
        </div>
      )}

      {/* Error */}
      {error && <p className="text-danger">{error}</p>}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-80 bg-white rounded-xl border border-line animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="bg-white rounded-xl border border-line p-10 text-center">
          <h2 className="text-lg font-semibold">Product not found</h2>
          <p className="mt-1 text-sm text-muted">
            {searchLabel
              ? `Nothing matches "${searchLabel}". Try another word.`
              : "No product matches your filters."}
          </p>
        </div>
      )}

      {/* Product grid */}
      {!loading && visible.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;