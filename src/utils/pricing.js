import coupons from "../data/coupons";

// Rounds to 2 decimals (avoids values like 109.94999999)
const round2 = (n) => Math.round(n * 100) / 100;

// Products from the API have no discount, so they get one from this list by id.
// 0 means "no discount" (no badge is shown)
const DEFAULT_DISCOUNTS = [0, 10, 15, 20, 25, 30];

// Discount % of a product. The product's own "discount" field wins if it has one
export const getDiscount = (product) => {
  if (!product) return 0;

  if (product.discount !== undefined && product.discount !== "") {
    return Math.min(90, Math.max(0, Number(product.discount) || 0));
  }

  return DEFAULT_DISCOUNTS[Number(product.id) % DEFAULT_DISCOUNTS.length] ?? 0;
};

// Price after the product discount
export const getFinalPrice = (product) => {
  const price = Number(product?.price) || 0;
  return round2(price * (1 - getDiscount(product) / 100));
};

// Finds a coupon by code (upper/lower case does not matter)
export const findCoupon = (code = "") =>
  coupons.find((c) => c.code === code.trim().toUpperCase());

// How many $ the coupon takes off. 0 if the cart is below the coupon's minimum
export const getCouponDiscount = (coupon, subtotal) => {
  if (!coupon || subtotal < coupon.minOrder) return 0;

  const amount =
    coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;

  return round2(Math.min(amount, subtotal)); // never more than the cart itself
};

// All the numbers for the order summary
// rows: [{ quantity, product }]
export const getCartTotals = (rows, coupon) => {
  const original = round2(
    rows.reduce((sum, r) => sum + Number(r.product.price) * r.quantity, 0)
  );
  const subtotal = round2(
    rows.reduce((sum, r) => sum + getFinalPrice(r.product) * r.quantity, 0)
  );
  const couponDiscount = getCouponDiscount(coupon, subtotal);

  return {
    original, // before any discount
    subtotal, // after product discounts
    productSavings: round2(original - subtotal),
    couponDiscount,
    total: round2(subtotal - couponDiscount),
  };
};