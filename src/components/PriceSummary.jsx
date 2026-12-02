// Price rows used by Cart and Checkout
// totals: the object returned by getCartTotals()
function PriceSummary({ totals, totalItems, coupon }) {
  const { original, subtotal, productSavings, couponDiscount, total } = totals;

  return (
    <div className="text-sm">
      <div className="flex justify-between py-2">
        <span className="text-muted">Price ({totalItems} items)</span>
        <span>${original.toFixed(2)}</span>
      </div>

      {productSavings > 0 && (
        <div className="flex justify-between py-2">
          <span className="text-muted">Product discount</span>
          <span className="text-success">-${productSavings.toFixed(2)}</span>
        </div>
      )}

      {coupon && (
        <div className="flex justify-between py-2">
          <span className="text-muted">Coupon ({coupon.code})</span>
          <span className="text-success">-${couponDiscount.toFixed(2)}</span>
        </div>
      )}

      {/* Coupon applied, but the cart is below its minimum */}
      {coupon && couponDiscount === 0 && subtotal < coupon.minOrder && (
        <p className="text-xs text-danger pb-2">
          Add ${(coupon.minOrder - subtotal).toFixed(2)} more to use{" "}
          {coupon.code}
        </p>
      )}

      <div className="flex justify-between py-3 mt-2 border-t border-line text-lg font-bold">
        <span>Total</span>
        <span>${total.toFixed(2)}</span>
      </div>
    </div>
  );
}

export default PriceSummary;