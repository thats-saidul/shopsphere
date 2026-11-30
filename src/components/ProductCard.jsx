import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ShoppingCart, Check } from "lucide-react";
import { useCart } from "../context/CartContext";

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const { id, title, price, category, image, rating } = product;

  const handleAddToCart = (e) => {
    e.stopPropagation(); // do not trigger the card click (opening details)
    addToCart(id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500); // back to normal after 1.5 sec
  };

  return (
    // Clicking anywhere on the card opens the details page
    <div
      onClick={() => navigate(`/products/${id}`)}
      className="bg-white rounded-xl border border-line overflow-hidden flex flex-col cursor-pointer transition-shadow duration-200 hover:shadow-lg hover:border-primary"
    >
      {/* Image */}
      <div className="h-48 p-4 flex items-center justify-center bg-white">
        <img src={image} alt={title} className="max-h-full object-contain" />
      </div>

      {/* Info */}
      <div className="p-4 pt-0 flex-1">
        <span className="text-xs uppercase tracking-wide text-muted">
          {category}
        </span>

        <h3 className="mt-1 font-medium line-clamp-2 min-h-12">{title}</h3>

        <div className="mt-2 flex items-center gap-1 text-sm">
          <Star size={14} className="fill-primary text-primary" />
          <span className="font-medium">{rating?.rate ?? 0}</span>
          <span className="text-muted">({rating?.count ?? 0})</span>
        </div>

        <p className="mt-2 text-xl font-bold">${Number(price).toFixed(2)}</p>
      </div>

      {/* Add to Cart */}
      <div className="p-4 pt-0">
        <button
          onClick={handleAddToCart}
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold py-2.5 rounded-lg transition"
        >
          {added ? <Check size={18} /> : <ShoppingCart size={18} />}
          {added ? "Added!" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;