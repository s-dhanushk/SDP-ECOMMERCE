import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import api from "../lib/api";
import { useAuth } from "./AuthContext";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState({ items: [] });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      setWishlist([]);
      setCart({ items: [] });
      return;
    }

    api.get("/products/wishlist").then((response) => setWishlist(response.data.data)).catch(() => {});
    api.get("/cart").then((response) => setCart(response.data.data || { items: [] })).catch(() => {});
  }, [isAuthenticated, user?.role]);

  const refreshCart = async () => {
    const response = await api.get("/cart");
    setCart(response.data.data || { items: [] });
  };

  const toggleWishlist = async (productId) => {
    const response = await api.post("/products/wishlist", { productId });
    setWishlist(response.data.data);
    toast.success("Wishlist updated");
  };

  const saveCartItem = async (productId, quantity) => {
    const exists = cart.items.some((item) => item.product?._id === productId || item.product === productId);
    const response = exists
      ? await api.put(`/cart/${productId}`, { quantity })
      : await api.post("/cart", { productId, quantity });
    setCart(response.data.data);
    toast.success("Cart updated");
  };

  const removeCartItem = async (productId) => {
    const response = await api.delete(`/cart/${productId}`);
    setCart(response.data.data);
    toast.success("Removed from cart");
  };

  const clearCart = async () => {
    await api.delete("/cart");
    setCart({ items: [] });
  };

  const value = useMemo(
    () => ({
      wishlist,
      cart,
      refreshCart,
      toggleWishlist,
      saveCartItem,
      removeCartItem,
      clearCart,
    }),
    [wishlist, cart],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
