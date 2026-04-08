import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import api from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("tribalcrafts_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("tribalcrafts_token"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    api
      .get("/auth/me")
      .then((response) => {
        setUser(response.data.data);
        localStorage.setItem("tribalcrafts_user", JSON.stringify(response.data.data));
      })
      .catch(() => {
        localStorage.removeItem("tribalcrafts_token");
        localStorage.removeItem("tribalcrafts_user");
        setToken(null);
        setUser(null);
      });
  }, [token]);

  const persistAuth = (payload) => {
    setToken(payload.token);
    setUser(payload.user);
    localStorage.setItem("tribalcrafts_token", payload.token);
    localStorage.setItem("tribalcrafts_user", JSON.stringify(payload.user));
  };

  const login = async (values) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", values);
      persistAuth(response.data);
      toast.success("Welcome back to TribalCrafts");
      return response.data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (endpoint, values) => {
    setLoading(true);
    try {
      const response = await api.post(endpoint, values);
      persistAuth(response.data);
      toast.success(endpoint.includes("seller") ? "Seller account submitted" : "Account created");
      return response.data.user;
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (values) => {
    const response = await api.put("/auth/profile", values);
    setUser(response.data.data);
    localStorage.setItem("tribalcrafts_user", JSON.stringify(response.data.data));
    toast.success("Profile updated");
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("tribalcrafts_token");
    localStorage.removeItem("tribalcrafts_user");
    toast.success("Signed out");
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      updateProfile,
      logout,
    }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
