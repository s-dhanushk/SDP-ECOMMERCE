import { Heart, LogOut, Menu, ShieldCheck, ShoppingBag, Store, User } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

const navLinkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? "bg-white/80 text-earth-bark shadow-sm" : "text-stone-700 hover:bg-white/50"
  }`;

function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { cart, wishlist } = useStore();

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="shell">
        <div className="panel flex items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="pattern-ring relative h-12 w-12 rounded-full bg-gradient-to-br from-earth-clay to-earth-ember" />
            <div>
              <div className="text-2xl font-semibold leading-none text-earth-bark">TribalCrafts</div>
              <div className="text-xs uppercase tracking-[0.35em] text-stone-500">artisan marketplace</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 lg:flex">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              Shop
            </NavLink>
            {user?.role === "seller" && (
              <NavLink to="/seller" className={navLinkClass}>
                Seller Studio
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/orders" className={navLinkClass}>
                Orders
              </NavLink>
            )}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            {user?.role === "user" && (
              <>
                <Link to="/products?view=wishlist" className="btn-secondary gap-2">
                  <Heart size={16} />
                  <span>{wishlist.length}</span>
                </Link>
                <Link to="/cart" className="btn-secondary gap-2">
                  <ShoppingBag size={16} />
                  <span>{cart.items?.length || 0}</span>
                </Link>
              </>
            )}

            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn-secondary gap-2">
                  {user?.role === "seller" ? <Store size={16} /> : user?.role === "admin" ? <ShieldCheck size={16} /> : <User size={16} />}
                  {user?.name?.split(" ")[0]}
                </Link>
                <button type="button" className="btn-primary gap-2" onClick={logout}>
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Join TribalCrafts
                </Link>
              </>
            )}
          </div>

          <button type="button" className="btn-secondary lg:hidden" onClick={() => setOpen((value) => !value)}>
            <Menu size={18} />
          </button>
        </div>

        {open && (
          <div className="panel mt-3 flex flex-col gap-3 px-4 py-4 lg:hidden">
            <NavLink to="/" className={navLinkClass} onClick={() => setOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/products" className={navLinkClass} onClick={() => setOpen(false)}>
              Shop
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/profile" className={navLinkClass} onClick={() => setOpen(false)}>
                Profile
              </NavLink>
            )}
            {user?.role === "user" && (
              <NavLink to="/cart" className={navLinkClass} onClick={() => setOpen(false)}>
                Cart
              </NavLink>
            )}
            {user?.role === "seller" && (
              <NavLink to="/seller" className={navLinkClass} onClick={() => setOpen(false)}>
                Seller Studio
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setOpen(false)}>
                Admin
              </NavLink>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
