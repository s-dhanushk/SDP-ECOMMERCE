import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("user");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    displayName: "",
    story: "",
    location: "",
    image: "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (mode === "seller") {
        await register("/auth/register-seller", {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          artisanProfile: {
            displayName: form.displayName,
            story: form.story,
            location: form.location,
            image: form.image,
          },
        });
        navigate("/seller");
      } else {
        await register("/auth/register", {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
        });
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <section className="shell pt-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="mesh-card p-8">
          <p className="eyebrow">Choose your path</p>
          <h1 className="section-title">Join as a customer or a tribal artisan seller.</h1>
          <p className="mt-4 text-sm leading-7 text-stone-600">
            Users can browse, save, and buy. Sellers get their own dashboard, order pipeline, stock controls, and an approval workflow managed by admins.
          </p>
          <div className="mt-6 grid gap-4">
            <button type="button" className={mode === "user" ? "btn-primary justify-center" : "btn-secondary justify-center"} onClick={() => setMode("user")}>
              Register as buyer
            </button>
            <button type="button" className={mode === "seller" ? "btn-primary justify-center" : "btn-secondary justify-center"} onClick={() => setMode("seller")}>
              Register as seller
            </button>
          </div>
        </div>

        <form className="panel p-8" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <input className="input" placeholder="Full name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            <input className="input" placeholder="Phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
            <input className="input md:col-span-2" type="email" placeholder="Email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
            <input className="input md:col-span-2" type="password" placeholder="Password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} />
          </div>

          {mode === "seller" && (
            <div className="mt-6 grid gap-4">
              <input className="input" placeholder="Artisan display name" value={form.displayName} onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} />
              <input className="input" placeholder="Location" value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
              <input className="input" placeholder="Profile image URL" value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} />
              <textarea className="input min-h-[140px]" placeholder="Share the artisan story" value={form.story} onChange={(event) => setForm((current) => ({ ...current, story: event.target.value }))} />
            </div>
          )}

          <button type="submit" className="btn-primary mt-6 w-full justify-center" disabled={loading}>
            {loading ? "Submitting..." : mode === "seller" ? "Create seller account" : "Create buyer account"}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Register;
