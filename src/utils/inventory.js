// ---------- Inventory (stock) ----------
// Products from the API have no stock number, so they start with a demo stock
// worked out from their id. Once the admin changes it, product.stock is saved.

export const LOW_STOCK_LIMIT = 5; // this many or fewer = "low stock"

export const getStock = (product) => {
  if (product?.stock !== undefined && product.stock !== "") {
    return Math.max(0, Math.floor(Number(product.stock) || 0));
  }

  const n = Number(product?.id) || 0;
  if (n % 11 === 0) return 0; // a few products start out of stock
  if (n % 7 === 0) return 3; // and a few start with low stock
  return 10 + ((n * 37) % 40);
};

const STOCK_STATUS = {
  out: { label: "Out of stock", style: "bg-danger/15 text-danger" },
  low: {
    label: "Low stock",
    style: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  },
  in: { label: "In stock", style: "bg-success/15 text-success" },
};

// stock → { key: "out" | "low" | "in", label, style }
export const getStockStatus = (stock) => {
  let key = "in";
  if (stock <= 0) key = "out";
  else if (stock <= LOW_STOCK_LIMIT) key = "low";

  return { key, ...STOCK_STATUS[key] };
};