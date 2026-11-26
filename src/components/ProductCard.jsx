import { useNavigate } from "react-router-dom";
import { Star, ShoppingCart } from "lucide-react";

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { id, title, price, category, image, rating } = product;

  const handleAddToCart = (e) => {
    e.stopPropagation(); // button chaple card er click (details e jaoa) jeno na hoy
    // Cart er kaj Step 8 e korbo
  };

  return (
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

      {/* Add to Cart: ekhon shudhu design, kaj korbe Step 8 e */}
      <div className="p-4 pt-0">
        <button
          onClick={handleAddToCart}
          className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold py-2.5 rounded-lg transition"
        >
          <ShoppingCart size={18} />
          Add to Cart
        </button>
      </div>
    </div>
  );
}

export default ProductCard;