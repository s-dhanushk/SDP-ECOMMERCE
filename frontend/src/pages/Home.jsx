import { ArrowRight, Leaf, ShieldCheck, Sparkles, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import api from "../lib/api";

const categories = ["Handicrafts", "Jewelry", "Textiles", "Paintings", "Sculptures", "Pottery"];

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    api.get("/products?featured=true&limit=3").then((response) => setFeaturedProducts(response.data.data)).catch(() => {});
  }, []);

  return (
    <div className="fade-up">
      <section className="shell pt-8">
        <div className="mesh-card tribal-grid relative overflow-hidden px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
          <div className="absolute -right-16 top-8 h-52 w-52 rounded-full bg-earth-ember/20 blur-3xl" />
          <div className="absolute -bottom-20 left-10 h-52 w-52 rounded-full bg-earth-moss/20 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="eyebrow">Tribal communities, global storefront</p>
              <h1 className="max-w-3xl text-5xl font-semibold leading-none text-earth-bark md:text-7xl">
                Handmade heritage, sold with dignity and modern reach.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
                TribalCrafts is a production-ready marketplace for handmade products created by tribal artisans, with seller-managed listings, protected checkout, and role-based dashboards.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/products" className="btn-primary gap-2">
                  Explore crafts
                  <ArrowRight size={16} />
                </Link>
                <Link to="/register" className="btn-secondary">
                  Become a buyer or seller
                </Link>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Artisan-led listings", value: "Seller-controlled catalog" },
                  { label: "Protected marketplace", value: "JWT roles and approval flow" },
                  { label: "Responsive UI", value: "Mobile-ready storefront" },
                ].map((item) => (
                  <div key={item.label} className="rounded-3xl border border-white/60 bg-white/60 p-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">{item.label}</div>
                    <div className="mt-2 text-base font-semibold text-earth-bark">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-[32px] border border-white/60 shadow-float">
                <img
                  src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80"
                  alt="Artisan weaving tribal textile"
                  className="h-[520px] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 left-6 max-w-xs rounded-[28px] border border-white/60 bg-white/85 p-5 shadow-float backdrop-blur">
                <div className="text-xs uppercase tracking-[0.25em] text-stone-500">Marketplace edge</div>
                <div className="mt-2 text-xl font-semibold text-earth-bark">Admin approvals, seller dashboards, user checkout, and product storytelling in one stack.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell pt-16">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: Store, title: "Seller-first platform", text: "Artisans manage only their own catalog, stock, and order statuses." },
            { icon: ShieldCheck, title: "Role-based control", text: "Admins moderate sellers and products while users get secure shopping flows." },
            { icon: Leaf, title: "Rooted aesthetic", text: "Earth-tone visuals, strong hierarchy, and responsive commerce UI." },
          ].map((feature) => (
            <div key={feature.title} className="panel p-6">
              <feature.icon className="mb-4 text-earth-clay" size={24} />
              <h3 className="text-3xl font-semibold text-earth-bark">{feature.title}</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell pt-16">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Browse by category</p>
            <h2 className="section-title">Craft forms shaped by place and tradition.</h2>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => (
            <Link
              key={category}
              to={`/products?category=${encodeURIComponent(category)}`}
              className="mesh-card relative overflow-hidden p-6 transition duration-300 hover:-translate-y-1"
            >
              <div
                className={`absolute inset-0 opacity-40 ${
                  index % 3 === 0 ? "bg-gradient-to-br from-earth-ember/20 to-transparent" : index % 3 === 1 ? "bg-gradient-to-br from-earth-moss/20 to-transparent" : "bg-gradient-to-br from-amber-100 to-transparent"
                }`}
              />
              <div className="relative">
                <div className="text-xs uppercase tracking-[0.3em] text-stone-500">Category</div>
                <div className="mt-8 text-4xl font-semibold text-earth-bark">{category}</div>
                <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-earth-clay">
                  Explore now
                  <ArrowRight size={16} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell pt-16">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Featured drops</p>
            <h2 className="section-title">Curated pieces from approved tribal sellers.</h2>
          </div>
          <Link to="/products" className="btn-secondary">
            View catalog
          </Link>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      <section className="shell pt-16">
        <div className="mesh-card px-6 py-10 sm:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow">Why this build works</p>
              <h2 className="section-title">Built like a real startup marketplace, not just a landing page.</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "MongoDB-backed product, cart, review, and order flows",
                "Seller registration with admin approval queue",
                "Joi validation and centralized backend error handling",
                "Full responsive frontend with protected routes",
              ].map((point) => (
                <div key={point} className="rounded-3xl border border-white/60 bg-white/65 p-5 text-sm font-semibold text-stone-700">
                  <Sparkles className="mb-3 text-earth-ember" size={16} />
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
