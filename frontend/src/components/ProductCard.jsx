import { Heart, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import RatingStars from "./RatingStars";

function ProductCard({ product }) {
  const { user } = useAuth();
  const { wishlist, toggleWishlist, saveCartItem } = useStore();

  const inWishlist = wishlist.some((item) => item._id === product._id);

  return (
    <div className="mesh-card group overflow-hidden">
      <div className="relative h-72 overflow-hidden">
        <img
          src={product.images?.[0] || "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=900&q=80"}
          alt={product.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute left-4 top-4 flex gap-2">
          <span className="badge">{product.category}</span>
          {product.featured && <span className="badge bg-amber-100 text-amber-700">Featured</span>}
        </div>
        {user?.role === "user" && (
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/85 p-3 text-stone-700 shadow-sm"
            onClick={() => toggleWishlist(product._id)}
          >
            <Heart size={16} className={inWishlist ? "fill-rose-500 text-rose-500" : ""} />
          </button>
        )}
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link to={`/products/${product._id}`} className="text-2xl font-semibold text-earth-bark">
              {product.name}
            </Link>
            <p className="mt-1 text-sm text-stone-500">
              by {product.seller?.artisanProfile?.displayName || product.seller?.name}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-earth-clay">Rs. {product.price}</div>
            <div className="text-xs text-stone-500">{product.stockQuantity} in stock</div>
          </div>
        </div>

        <p className="line-clamp-2 text-sm text-stone-600">{product.description}</p>
        <RatingStars value={product.averageRating} count={product.numReviews} compact />

        <div className="flex gap-3">
          <Link to={`/products/${product._id}`} className="btn-secondary flex-1">
            View details
          </Link>
          {user?.role === "user" && (
            <button type="button" className="btn-primary gap-2" onClick={() => saveCartItem(product._id, 1)}>
              <ShoppingBag size={16} />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
