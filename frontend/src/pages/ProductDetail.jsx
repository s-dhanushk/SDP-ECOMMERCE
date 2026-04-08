import { Heart, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";

import RatingStars from "../components/RatingStars";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import api from "../lib/api";

function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { saveCartItem, toggleWishlist, wishlist } = useStore();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });

  const loadProduct = () => {
    api.get(`/products/${id}`).then((response) => {
      setProduct(response.data.data);
      setReviews(response.data.reviews);
    });
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  if (!product) {
    return (
      <section className="shell pt-8">
        <div className="panel p-10">Loading product...</div>
      </section>
    );
  }

  const inWishlist = wishlist.some((item) => item._id === product._id);

  const submitReview = async (event) => {
    event.preventDefault();
    await api.post(`/products/${product._id}/reviews`, reviewForm);
    toast.success("Review saved");
    setReviewForm({ rating: 5, title: "", comment: "" });
    loadProduct();
  };

  return (
    <section className="shell pt-8">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="mesh-card overflow-hidden">
          <img
            src={product.images?.[0] || "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=1200&q=80"}
            alt={product.name}
            className="h-full min-h-[430px] w-full object-cover"
          />
        </div>

        <div className="panel p-7">
          <p className="eyebrow">{product.category}</p>
          <h1 className="text-5xl font-semibold text-earth-bark">{product.name}</h1>
          <p className="mt-3 text-sm uppercase tracking-[0.3em] text-stone-500">
            by {product.seller?.artisanProfile?.displayName || product.seller?.name}
          </p>
          <div className="mt-4">
            <RatingStars value={product.averageRating} count={product.numReviews} />
          </div>
          <div className="mt-6 text-4xl font-extrabold text-earth-clay">Rs. {product.price}</div>
          <p className="mt-6 text-base leading-8 text-stone-600">{product.description}</p>

          <div className="mt-6 grid gap-4 rounded-[24px] border border-white/60 bg-white/60 p-5 sm:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-stone-500">Materials</div>
              <div className="mt-2 text-sm text-stone-700">{product.materials?.join(", ") || "Natural mixed materials"}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-stone-500">Stock</div>
              <div className="mt-2 text-sm text-stone-700">{product.stockQuantity} available</div>
            </div>
          </div>

          <div className="mt-6 rounded-[24px] border border-white/60 bg-[#fff8ef] p-5">
            <div className="text-xs uppercase tracking-[0.25em] text-stone-500">Seller story</div>
            <div className="mt-2 text-xl font-semibold text-earth-bark">
              {product.seller?.artisanProfile?.displayName || product.seller?.name}
            </div>
            <div className="mt-2 text-sm text-stone-600">
              {product.seller?.artisanProfile?.story || "This artisan brings traditional techniques into a digital marketplace with direct ownership."}
            </div>
            <div className="mt-2 text-sm font-semibold text-earth-moss">{product.seller?.artisanProfile?.location || "India"}</div>
          </div>

          {user?.role === "user" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <input
                type="number"
                min="1"
                max={product.stockQuantity}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                className="input max-w-[120px]"
              />
              <button type="button" className="btn-primary gap-2" onClick={() => saveCartItem(product._id, quantity)}>
                <ShoppingBag size={16} />
                Add to cart
              </button>
              <button type="button" className="btn-secondary gap-2" onClick={() => toggleWishlist(product._id)}>
                <Heart size={16} className={inWishlist ? "fill-rose-500 text-rose-500" : ""} />
                Wishlist
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.95fr]">
        <div className="panel p-7">
          <p className="eyebrow">Customer reviews</p>
          <div className="space-y-5">
            {reviews.map((review) => (
              <div key={review._id} className="rounded-[24px] border border-white/60 bg-white/60 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-lg font-semibold text-earth-bark">{review.user?.name}</div>
                  <RatingStars value={review.rating} compact />
                </div>
                {review.title && <div className="mt-2 text-sm font-semibold text-stone-700">{review.title}</div>}
                <p className="mt-2 text-sm leading-7 text-stone-600">{review.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {user?.role === "user" && (
          <form className="panel p-7" onSubmit={submitReview}>
            <p className="eyebrow">Leave a review</p>
            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Rating</span>
                <select
                  className="input"
                  value={reviewForm.rating}
                  onChange={(event) => setReviewForm((current) => ({ ...current, rating: Number(event.target.value) }))}
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} stars
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Title</span>
                <input
                  className="input"
                  value={reviewForm.title}
                  onChange={(event) => setReviewForm((current) => ({ ...current, title: event.target.value }))}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">Comment</span>
                <textarea
                  className="input min-h-[140px]"
                  value={reviewForm.comment}
                  onChange={(event) => setReviewForm((current) => ({ ...current, comment: event.target.value }))}
                />
              </label>
              <button type="submit" className="btn-primary">
                Submit review
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

export default ProductDetail;
