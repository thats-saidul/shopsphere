import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import ProductCard from "../components/ProductCard";

function Products() {
  const { products, loading, error } = useProducts();
  const [searchParams] = useSearchParams();

  // Topbar er search bar theke URL e ?search=... ashe
  const search = (searchParams.get("search") || "").trim().toLowerCase();

  // Title ba category te search text thakle dekhabe
  const filtered = products.filter(
    (p) =>
      p.title.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search)
  );

  return (
    <div>
      {/* Header: title + Add Product button */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          {!loading && (
            <p className="text-muted text-sm">{filtered.length} ta product</p>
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
      {!loading && !error && filtered.length === 0 && (
        <p className="text-muted">Kono product paoa jay ni.</p>
      )}

      {/* Product grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Products;