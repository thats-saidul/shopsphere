import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";

function Wishlist() {
  const { products, loading } = useProducts();
  const { ids } = useWishlist();

  // Keep the order of the ids (newest first) and skip products that were deleted
  const items = ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Wishlist</h1>
        {!loading && (
          <p className="text-muted text-sm">{items.length} items</p>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-80 bg-white rounded-xl border border-line animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && items.length === 0 && (
        <div className="bg-white rounded-xl border border-line p-10 text-center">
          <Heart size={40} className="mx-auto text-muted" />
          <h2 className="mt-3 text-lg font-semibold">Your wishlist is empty</h2>
          <p className="mt-1 text-sm text-muted">
            Tap the heart on a product to save it here.
          </p>
          <Link
            to="/products"
            className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2.5 rounded-lg transition"
          >
            Browse products
          </Link>
        </div>
      )}

      {/* Products */}
      {!loading && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;