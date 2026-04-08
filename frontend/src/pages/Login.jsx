import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const user = await login(form);
      const redirect =
        location.state?.from?.pathname ||
        (user.role === "admin" ? "/admin" : user.role === "seller" ? "/seller" : "/");
      navigate(redirect);
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <section className="shell pt-8">
      <div className="mx-auto max-w-xl panel p-8">
        <p className="eyebrow">Sign in</p>
        <h1 className="section-title">Access your TribalCrafts account.</h1>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
          <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
        <p className="mt-4 text-sm text-stone-500">
          New here?{" "}
          <Link to="/register" className="font-semibold text-earth-clay">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Login;
