import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductContext";
import { useUsers } from "../context/UserContext";
import { useOrders } from "../context/OrdersContext";
import { getUserId } from "../utils/auth";
import PriceSummary from "../components/PriceSummary";
import { getCartTotals, getFinalPrice } from "../utils/pricing";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

const paymentOptions = [
  { value: "cod", label: "Cash on Delivery" },
  { value: "online", label: "Online payment (demo)" },
];

// "john doe" → "John Doe"
const capitalize = (text = "") => text.replace(/\b\w/g, (c) => c.toUpperCase());

function Checkout() {
  const navigate = useNavigate();
  const { cart, loading, clearCart, coupon } = useCart();
  const { products, reduceStock } = useProducts();
  const { users } = useUsers();
  const { placeOrder } = useOrders();

  // Prefill the form from the logged-in user's profile
  const me = users.find((u) => String(u.id) === String(getUserId()));
  const [form, setForm] = useState({
    fullName: capitalize(
      `${me?.name?.firstname ?? ""} ${me?.name?.lastname ?? ""}`.trim()
    ),
    phone: me?.phone ?? "",
    city: capitalize(me?.address?.city ?? ""),
    address: capitalize(me?.address?.street ?? ""),
  });
  const [payment, setPayment] = useState("cod");
  const [placing, setPlacing] = useState(false); // true while the order is being placed

  // Join every cart item with its full product data
  const rows = cart.items
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((row) => row.product);

  const totalItems = rows.reduce((sum, r) => sum + r.quantity, 0);
  // Price, product discounts, coupon discount and final total
  const totals = getCartTotals(rows, coupon);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPlacing(true); // stops the "empty cart" redirect below

    placeOrder({
      // Snapshot: copy the product data as it is right now
      items: rows.map(({ quantity, product }) => ({
        productId: product.id,
        title: product.title,
        price: getFinalPrice(product), // price after the product discount
        image: product.image,
        quantity,
      })),
      shipping: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
      },
      payment,
      // Only saved when the coupon really took money off
      coupon:
        totals.couponDiscount > 0
          ? { code: coupon.code, discount: totals.couponDiscount }
          : null,
    });

    // Take the bought items out of the stock (Inventory)
    reduceStock(
      rows.map(({ quantity, product }) => ({ productId: product.id, quantity }))
    );

    clearCart(true); // silent: no "Cart cleared" toast
    navigate("/orders");
  };

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // Nothing to check out → back to the cart
  if (rows.length === 0 && !placing) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div>
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-dark dark:hover:text-white mb-4"
      >
        <ArrowLeft size={16} />
        Back to cart
      </Link>

      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Shipping + payment form */}
        <form
          id="checkout-form"
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-line p-6 space-y-5"
        >
          <h2 className="font-semibold">Shipping details</h2>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1">Full name</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">City</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>

          <h2 className="font-semibold pt-2">Payment method</h2>

          <div className="grid sm:grid-cols-2 gap-3">
            {paymentOptions.map((option) => (
              <label
                key={option.value}
                className={`flex items-center gap-3 border rounded-lg px-4 py-3 cursor-pointer transition ${
                  payment === option.value
                    ? "border-primary bg-primary/10"
                    : "border-line hover:border-dark"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={option.value}
                  checked={payment === option.value}
                  onChange={() => setPayment(option.value)}
                  className="accent-primary"
                />
                <span className="font-medium">{option.label}</span>
              </label>
            ))}
          </div>

          <p className="text-xs text-muted">
            This is a demo shop. No card details are collected.
          </p>
        </form>

        {/* Order summary */}
        <div className="bg-white rounded-xl border border-line p-5 lg:sticky lg:top-24">
          <h2 className="font-semibold mb-4">Your order</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto">
            {rows.map(({ productId, quantity, product }) => (
              <div key={productId} className="flex items-center gap-3">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-12 h-12 object-contain bg-photo rounded-lg p-1"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">
                    {product.title}
                  </p>
                  <p className="text-xs text-muted">
                    {quantity} × ${getFinalPrice(product).toFixed(2)}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  ${(getFinalPrice(product) * quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Price, discounts, coupon and total */}
          <div className="mt-4 pt-2 border-t border-line">
            <PriceSummary
              totals={totals}
              totalItems={totalItems}
              coupon={coupon}
            />
          </div>

          {/* Outside the <form>, so it points to the form with the form attribute */}
          <button
            type="submit"
            form="checkout-form"
            className="w-full bg-primary hover:bg-primary-dark text-dark font-semibold py-3 rounded-lg transition"
          >
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;