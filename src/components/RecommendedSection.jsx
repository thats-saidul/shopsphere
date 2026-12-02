import { Sparkles } from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { getRecommendations } from "../utils/recommend";
import ProductRail from "./ProductRail";

// "Recommended for you" row, based on what the user viewed, liked and added to the cart
function RecommendedSection({ limit = 8 }) {
  const { products } = useProducts();
  const { viewed } = useRecentlyViewed();
  const { ids: wishlistIds } = useWishlist();
  const { cart } = useCart();

  const { items, personalized, topCategory } = getRecommendations({
    products,
    viewedIds: viewed.map((v) => v.id),
    wishlistIds,
    cartIds: cart.items.map((i) => i.productId),
    limit,
  });

  return (
    <ProductRail
      icon={Sparkles}
      title={personalized ? "Recommended for you" : "Popular right now"}
      subtitle={
        personalized
          ? `Based on your interest in ${topCategory}`
          : "Top rated products in the shop"
      }
      products={items}
    />
  );
}

export default RecommendedSection;