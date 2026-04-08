import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import api from "../lib/api";

const categories = ["", "Handicrafts", "Jewelry", "Textiles", "Paintings", "Sculptures", "Pottery", "Home Decor"];

function Products() {
  const { user } = useAuth();
  const { wishlist } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    rating: searchParams.get("rating") || "",
    page: Number(searchParams.get("page") || 1),
  });

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });
    setSearchParams(params, { replace: true });

    api.get(`/products?${params.toString()}`).then((response) => {
      setProducts(response.data.data);
      setPagination(response.data.pagination);
    });
  }, [filters, setSearchParams]);

  const viewingWishlist = searchParams.get("view") === "wishlist" && user?.role === "user";
  const visibleProducts = useMemo(() => (viewingWishlist ? wishlist : products), [products, wishlist, viewingWishlist]);

  return (
    <section className="shell pt-8">
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="panel h-fit p-5">
          <p className="eyebrow">Filter products</p>
          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Search</span>
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  className="input pl-11"
                  value={filters.search}
                  onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value, page: 1 }))}
                  placeholder="Search by craft or keyword"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Category</span>
              <select
                className="input"
                value={filters.category}
                onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value, page: 1 }))}
              >
                {categories.map((category) => (
                  <option key={category || "all"} value={category}>
                    {category || "All categories"}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="mb-2 block text-sm font-semibold">Min price</span>
                <input
                  className="input"
                  type="number"
                  value={filters.minPrice}
                  onChange={(event) => setFilters((current) => ({ ...current, minPrice: event.target.value, page: 1 }))}
                />
              </label>
              <label>
                <span className="mb-2 block text-sm font-semibold">Max price</span>
                <input
                  className="input"
                  type="number"
                  value={filters.maxPrice}
                  onChange={(event) => setFilters((current) => ({ ...current, maxPrice: event.target.value, page: 1 }))}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Minimum rating</span>
              <select
                className="input"
                value={filters.rating}
                onChange={(event) => setFilters((current) => ({ ...current, rating: event.target.value, page: 1 }))}
              >
                <option value="">All ratings</option>
                <option value="4">4 stars & up</option>
                <option value="3">3 stars & up</option>
                <option value="2">2 stars & up</option>
              </select>
            </label>

            <button
              type="button"
              className="btn-secondary w-full"
              onClick={() => setFilters({ search: "", category: "", minPrice: "", maxPrice: "", rating: "", page: 1 })}
            >
              Reset filters
            </button>
          </div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{viewingWishlist ? "Wishlist" : "Marketplace catalog"}</p>
              <h1 className="section-title">{viewingWishlist ? "Saved pieces you love" : "Shop handmade tribal products"}</h1>
            </div>
            <div className="text-sm text-stone-500">
              Showing {visibleProducts.length} item{visibleProducts.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {!viewingWishlist && pagination.pages > 1 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {Array.from({ length: pagination.pages }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={pageNumber === pagination.page ? "btn-primary" : "btn-secondary"}
                  onClick={() => setFilters((current) => ({ ...current, page: pageNumber }))}
                >
                  {pageNumber}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Products;
