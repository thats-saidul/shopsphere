import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductContext";
import ConfirmModal from "../components/ConfirmModal";

function Cart() {
  const { cart, loading, error, updateQuantity, removeItem, clearCart } =
    useCart();
  const { products } = useProducts();
  const [showClear, setShowClear] = useState(false);

  // Join every cart item with its full product data
  const rows = cart.items
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((row) => row.product); // skip items whose product was deleted

  const totalItems = rows.reduce((sum, r) => sum + r.quantity, 0);
  const totalPrice = rows.reduce(
    (sum, r) => sum + Number(r.product.price) * r.quantity,
    0
  );

  const handleClear = () => {
    clearCart();
    setShowClear(false);
  };

  if (loading) {
    return (
      <div className="h-64 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Cart</h1>
          <p className="text-muted text-sm">{totalItems} items</p>
        </div>

        {rows.length > 0 && (
          <button
            onClick={() => setShowClear(true)}
            className="flex items-center gap-2 border border-danger text-danger hover:bg-danger hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Trash2 size={16} />
            Clear Cart
          </button>
        )}
      </div>

      {error && <p className="text-danger mb-4">{error}</p>}

      {/* Empty cart */}
      {rows.length === 0 && !error && (
        <div className="bg-white rounded-xl border border-line p-10 text-center">
          <ShoppingCart size={40} className="mx-auto text-muted" />
          <h2 className="mt-3 text-lg font-semibold">Your cart is empty</h2>
          <Link
            to="/products"
            className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2.5 rounded-lg transition"
          >
            Start shopping
          </Link>
        </div>
      )}

      {/* Cart list + Summary */}
      {rows.length > 0 && (
        <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Items */}
          <div className="space-y-4">
            {rows.map(({ productId, quantity, product }) => (
              <div
                key={productId}
                className="bg-white rounded-xl border border-line p-4 flex flex-wrap items-center gap-4"
              >
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-20 h-20 object-contain bg-photo rounded-lg p-1"
                />

                <div className="flex-1 min-w-45">
                  <Link
                    to={`/products/${product.id}`}
                    className="font-medium line-clamp-2 hover:text-primary-dark"
                  >
                    {product.title}
                  </Link>
                  <p className="text-sm text-muted capitalize">
                    {product.category}
                  </p>
                  <p className="mt-1 font-semibold">
                    ${Number(product.price).toFixed(2)}
                  </p>
                </div>

                {/* Quantity */}
                <div className="flex items-center border border-line rounded-lg">
                  <button
                    onClick={() => updateQuantity(productId, quantity - 1)}
                    className="p-2 hover:bg-page rounded-l-lg"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-10 text-center font-medium">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(productId, quantity + 1)}
                    className="p-2 hover:bg-page rounded-r-lg"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {/* Subtotal */}
                <p className="w-24 text-right font-bold">
                  ${(Number(product.price) * quantity).toFixed(2)}
                </p>

                {/* Remove */}
                <button
                  onClick={() => removeItem(productId)}
                  className="p-2 text-danger hover:bg-danger hover:text-white rounded-lg transition"
                  title="Remove"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Right column: Summary box + Checkout button (sticky together) */}
          <div className="space-y-4 lg:sticky lg:top-24">
            {/* Summary box */}
            <div className="bg-white rounded-xl border border-line p-5">
              <h2 className="font-semibold mb-4">Order Summary</h2>

              <div className="flex justify-between text-sm py-2">
                <span className="text-muted">Total items</span>
                <span>{totalItems}</span>
              </div>

              <div className="flex justify-between py-3 mt-2 border-t border-line text-lg font-bold">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout button: outside the box, fixed size */}
            <Link
              to="/checkout"
              className="flex items-center justify-center w-full lg:w-80 h-12 shrink-0 whitespace-nowrap bg-primary hover:bg-primary-dark text-dark font-semibold rounded-lg transition"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}

      {/* Clear cart confirmation modal */}
      <ConfirmModal
        open={showClear}
        title="Clear the cart?"
        message="All products in your cart will be removed."
        confirmLabel="Clear Cart"
        onConfirm={handleClear}
        onCancel={() => setShowClear(false)}
      />
    </div>
  );
}

export default Cart;