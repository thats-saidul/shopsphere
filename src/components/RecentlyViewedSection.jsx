import { History } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import ProductRail from "./ProductRail";

// "Recently viewed" row. excludeId: hide this product (the one on the current page)
function RecentlyViewedSection({ excludeId = null }) {
  const { products } = useProducts();
  const { viewed, clearViewed } = useRecentlyViewed();

  // Ids → full products (skip deleted products and the excluded one)
  const items = viewed
    .filter((v) => v.id !== excludeId)
    .map((v) => products.find((p) => p.id === v.id))
    .filter(Boolean);

  return (
    <ProductRail
      icon={History}
      title="Recently viewed"
      subtitle={`${items.length} products you checked out lately`}
      products={items}
      action={
        <button
          onClick={clearViewed}
          className="text-sm text-danger hover:underline mr-1"
        >
          Clear
        </button>
      }
    />
  );
}

export default RecentlyViewedSection;