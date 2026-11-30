import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductCard from "../components/ProductCard";

// Sort er option gulo. "default" e kono sort nai (list jemon ache temon)
const sortOptions = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Rating: High to Low" },
];

// Protita sort option er jonno compare function
const sorters = {
  "price-asc": (a, b) => Number(a.price) - Number(b.price),
  "price-desc": (a, b) => Number(b.price) - Number(a.price),
  "rating-desc": (a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0),
};

function Products() {
  const { products, loading, error } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL theke tin ta filter pori
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "default";

  // URL er ekta param bodlay, baki gulo rekhe dey
  const updateParam = (key, value, defaultValue) => {
    const params = new URLSearchParams(searchParams);
    if (value === defaultValue) {
      params.delete(key); // default hole URL e rakhar dorkar nai
    } else {
      params.set(key, value);
    }
    setSearchParams(params, { replace: true });
  };

  // Product gulo theke unique category list
  const categories = [...new Set(products.map((p) => p.category))];

  // 1. Filter: search + category
  const filtered = products.filter(
    (p) =>
      (p.title.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)) &&
      (category === "all" || p.category === category)
  );

  // 2. Sort: copy kore sort kori, noyto original array bodle jay
  const visible = sorters[sort] ? [...filtered].sort(sorters[sort]) : filtered;

  return (
    <div>
      {/* Header: title + Add Product button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          {!loading && (
            <p className="text-muted text-sm">{visible.length} ta product</p>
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

      {/* Filter bar: category chip + sort */}
      {!loading && products.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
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

      {/* Kono product mile ni */}
      {!loading && !error && visible.length === 0 && (
        <p className="text-muted">Kono product paoa jay ni.</p>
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