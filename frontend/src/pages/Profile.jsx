import { useState } from "react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    avatar: user?.avatar || "",
    displayName: user?.artisanProfile?.displayName || "",
    story: user?.artisanProfile?.story || "",
    location: user?.artisanProfile?.location || "",
    image: user?.artisanProfile?.image || "",
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        avatar: form.avatar,
        ...(user.role === "seller"
          ? {
              artisanProfile: {
                displayName: form.displayName,
                story: form.story,
                location: form.location,
                image: form.image,
              },
            }
          : {}),
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Profile update failed");
    }
  };

  return (
    <section className="shell pt-8">
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="mesh-card p-8">
          <p className="eyebrow">Account</p>
          <h1 className="section-title">{user.role === "seller" ? "Artisan profile" : "Your profile"}</h1>
          <div className="mt-4 space-y-2 text-sm text-stone-600">
            <div>Email: {user.email}</div>
            <div>Role: {user.role}</div>
            {user.role === "seller" && <div>Approval: {user.sellerStatus}</div>}
          </div>
        </div>

        <form className="panel p-8" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <input className="input" placeholder="Name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            <input className="input" placeholder="Phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
            <input className="input md:col-span-2" placeholder="Avatar URL" value={form.avatar} onChange={(event) => setForm((current) => ({ ...current, avatar: event.target.value }))} />
          </div>

          {user.role === "seller" && (
            <div className="mt-6 grid gap-4">
              <input className="input" placeholder="Display name" value={form.displayName} onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))} />
              <input className="input" placeholder="Location" value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} />
              <input className="input" placeholder="Artisan image URL" value={form.image} onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))} />
              <textarea className="input min-h-[140px]" placeholder="Artisan story" value={form.story} onChange={(event) => setForm((current) => ({ ...current, story: event.target.value }))} />
            </div>
          )}

          <button type="submit" className="btn-primary mt-6">Save changes</button>
        </form>
      </div>
    </section>
  );
}

export default Profile;
