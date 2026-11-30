import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";

function WishlistButton({ productId, className = "" }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const liked = isInWishlist(productId);

  const handleClick = (e) => {
    e.stopPropagation(); // do not open the product details when used on a card
    toggleWishlist(productId);
  };

  return (
    <button
      onClick={handleClick}
      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={liked}
      className={`p-2 rounded-full transition ${className}`}
    >
      <Heart
        size={20}
        className={liked ? "fill-danger text-danger" : "text-muted"}
      />
    </button>
  );
}

export default WishlistButton;