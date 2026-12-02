import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Star,
  Minus,
  Plus,
  ShoppingCart,
  Pencil,
  Trash2,
  ChevronRight,
  Check,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import ZoomImage from "../components/ZoomImage";
import ConfirmModal from "../components/ConfirmModal";
import WishlistButton from "../components/WishlistButton";
import CouponBox from "../components/CouponBox";
import RecentlyViewedSection from "../components/RecentlyViewedSection";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import { getDiscount, getFinalPrice } from "../utils/pricing";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, loading, deleteProduct } = useProducts();
  const { addToCart } = useCart();
  const { addViewed } = useRecentlyViewed();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  // When the product changes: reset quantity to 1 and scroll to the top
  useEffect(() => {
    setQuantity(1);
    window.scrollTo({ top: 0 });
  }, [id]);

  // Save this product to "Recently viewed" (once the products are loaded)
  useEffect(() => {
    if (loading) return;
    const viewedProduct = products.find((p) => String(p.id) === id);
    if (viewedProduct) addViewed(viewedProduct.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, loading]);

  // Loading
  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // Find the product that matches the id in the URL
  const product = products.find((p) => String(p.id) === id);

  // Product does not exist
  if (!product) {
    return (
      <div className="bg-white rounded-xl border border-line p-10 text-center">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <Link
          to="/products"
          className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2 rounded-lg transition"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const { title, price, category, image, description, rating } = product;
  const rate = rating?.rate ?? 0;
  const discount = getDiscount(product);
  const finalPrice = getFinalPrice(product);

  // Other products from the same category (excluding this one), max 4
  const related = products
    .filter((p) => p.category === category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    addToCart(product.id, quantity); // adds the selected quantity
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleDelete = () => {
    deleteProduct(product.id);
    navigate("/products");
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex items-center flex-wrap gap-1 text-sm text-muted mb-4">
        <Link to="/products" className="hover:text-dark dark:hover:text-white">
          Products
        </Link>
        <ChevronRight size={14} />
        <Link
          to={`/products?search=${encodeURIComponent(category)}`}
          className="hover:text-dark dark:hover:text-white capitalize"
        >
          {category}
        </Link>
        <ChevronRight size={14} />
        <span className="text-dark dark:text-white line-clamp-1">{title}</span>
      </nav>

      {/* Main card: image on the left, info on the right */}
      <div className="bg-white rounded-xl border border-line p-4 md:p-6 grid md:grid-cols-2 gap-6 md:gap-10">
        {/* Image */}
        <ZoomImage src={image} alt={title} />

        {/* Info */}
        <div className="flex flex-col">
          {/* Category + Edit/Delete */}
          <div className="flex items-start justify-between gap-3">
            <span className="text-xs uppercase tracking-wide bg-page text-muted px-3 py-1 rounded-full">
              {category}
            </span>

            <div className="flex gap-2">
              <Link
                to={`/products/${product.id}/edit`}
                className="flex items-center gap-1.5 border border-line hover:border-dark px-3 py-1.5 rounded-lg text-sm font-medium transition"
              >
                <Pencil size={15} />
                Edit
              </Link>
              <button
                onClick={() => setShowDelete(true)}
                className="flex items-center gap-1.5 border border-danger text-danger hover:bg-danger hover:text-white px-3 py-1.5 rounded-lg text-sm font-medium transition"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </div>

          <h1 className="mt-4 text-2xl font-semibold">{title}</h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={18}
                  className={
                    n <= Math.round(rate)
                      ? "fill-primary text-primary"
                      : "text-line"
                  }
                />
              ))}
            </div>
            <span className="text-sm text-muted">
              {rate} ({rating?.count ?? 0} ratings)
            </span>
          </div>

          {/* Price (+ old price and badge when there is a discount) */}
          <div className="mt-5 pt-5 border-t border-line flex flex-wrap items-center gap-3">
            <p className="text-3xl font-bold">${finalPrice.toFixed(2)}</p>
            {discount > 0 && (
              <>
                <p className="text-lg text-muted line-through">
                  ${Number(price).toFixed(2)}
                </p>
                <span className="bg-danger text-white text-sm font-bold px-2.5 py-1 rounded-md">
                  -{discount}%
                </span>
              </>
            )}
          </div>
          {discount > 0 && (
            <p className="mt-1 text-sm text-success font-medium">
              You save ${(Number(price) - finalPrice).toFixed(2)}
            </p>
          )}

          {/* Quantity */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-muted">Quantity</span>
            <div className="flex items-center border border-line rounded-lg">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 hover:bg-page rounded-l-lg"
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="p-2.5 hover:bg-page rounded-r-lg"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Add to Cart + Wishlist */}
          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold px-10 py-3 rounded-lg transition"
            >
              {added ? <Check size={20} /> : <ShoppingCart size={20} />}
              {added ? "Added to Cart" : "Add to Cart"}
            </button>

            <WishlistButton
              productId={product.id}
              className="border border-line hover:border-dark h-12 w-12 flex items-center justify-center"
            />
          </div>
          {/* ↑ closes the "Add to Cart + Wishlist" wrapper (this was missing) */}

          {/* Coupon: applied to the whole cart */}
          <CouponBox className="mt-6" />
        </div>
        {/* ↑ closes the Info div */}
      </div>
      {/* ↑ closes the Main card div */}

      {/* Product details */}
      <div className="mt-6 bg-white rounded-xl border border-line overflow-hidden">
        <div className="px-6 py-4 bg-page border-b border-line">
          <h2 className="font-semibold">Product details</h2>
        </div>
        <div className="p-6">
          <p className="text-dark-soft dark:text-white/80 leading-relaxed">
            {description}
          </p>

          <dl className="mt-5 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
            <dt className="text-muted">Product ID</dt>
            <dd>{product.id}</dd>
            <dt className="text-muted">Category</dt>
            <dd className="capitalize">{category}</dd>
            <dt className="text-muted">Rating</dt>
            <dd>
              {rate} / 5 ({rating?.count ?? 0} ratings)
            </dd>
          </dl>
        </div>
      </div>

      {/* You may also like */}
      {related.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">You may also like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Recently viewed (without the product on this page) */}
      <div className="mt-8">
        <RecentlyViewedSection excludeId={product.id} />
      </div>

      {/* Delete confirmation modal */}
      <ConfirmModal
        open={showDelete}
        title="Delete this product?"
        message={`"${title}" will be removed.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}

export default ProductDetails;