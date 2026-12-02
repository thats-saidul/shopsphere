import { useState } from "react";
import { BadgePercent, Check, Tag, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCoupons } from "../context/CouponContext";

// Coupon input + list of available coupons.
// The coupon is saved with the cart, so Cart and Checkout use it too
function CouponBox({ className = "" }) {
  const { coupon, applyCoupon, removeCoupon } = useCart();
    const { liveCoupons } = useCoupons(); // only active, not expired coupons
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleApply = (value) => {
    if (!value.trim()) {
      setError("Please enter a coupon code");
      return;
    }

    if (applyCoupon(value)) {
      setCode("");
      setError("");
    } else {
      setError("Invalid coupon code");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleApply(code);
  };

  return (
    <div
      className={`bg-white border border-dashed border-line rounded-xl p-4 ${className}`}
    >
      <div className="flex items-center gap-2 font-semibold">
        <BadgePercent size={18} className="text-primary-dark" />
        Have a coupon?
      </div>

      {coupon ? (
        // A coupon is already applied
        <div className="mt-3 flex items-center justify-between gap-3 bg-success/10 border border-success/30 rounded-lg px-3 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Check size={16} className="text-success shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-sm">{coupon.code} applied</p>
              <p className="text-xs text-muted truncate">
                {coupon.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={removeCoupon}
            title="Remove coupon"
            className="p-1.5 text-muted hover:text-danger rounded-lg transition"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError("");
              }}
              placeholder="Enter coupon code"
              className="flex-1 min-w-0 border border-line rounded-lg px-3 py-2 uppercase placeholder:normal-case outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="submit"
              className="bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2 rounded-lg transition"
            >
              Apply
            </button>
          </form>

          {error && <p className="mt-2 text-sm text-danger">{error}</p>}

          {/* Available coupons: click one to apply it */}
          <div className="mt-3 space-y-2">
            {liveCoupons.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => handleApply(c.code)}
                className="w-full flex items-center gap-3 text-left text-sm border border-line hover:border-primary hover:bg-primary/10 rounded-lg px-3 py-2 transition"
              >
                <span className="flex items-center gap-1.5 border border-dashed border-primary-dark rounded-md px-2 py-0.5 font-semibold shrink-0">
                  <Tag size={13} />
                  {c.code}
                </span>
                <span className="text-muted">{c.description}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <p className="mt-3 text-xs text-muted">
        The coupon is applied to your whole cart.
      </p>
    </div>
  );
}

export default CouponBox;