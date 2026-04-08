import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useStore } from "../context/StoreContext";
import api from "../lib/api";

function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart } = useStore();
  const [form, setForm] = useState({
    fullName: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    phone: "",
    paymentMethod: "dummy",
  });

  const subtotal = (cart.items || []).reduce(
    (total, item) => total + item.quantity * (item.product?.price || item.snapshot?.price || 0),
    0,
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post("/orders", {
        shippingAddress: {
          fullName: form.fullName,
          address: form.address,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
          phone: form.phone,
        },
        paymentMethod: form.paymentMethod,
      });
      await clearCart();
      toast.success("Order placed successfully");
      navigate(`/orders?order=${response.data.data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Checkout failed");
    }
  };

  return (
    <section className="shell pt-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form className="panel p-6" onSubmit={handleSubmit}>
          <p className="eyebrow">Checkout</p>
          <h1 className="section-title">Confirm shipping and payment</h1>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {["fullName", "address", "city", "state", "postalCode", "country", "phone"].map((field) => (
              <input
                key={field}
                className={`input ${field === "address" ? "md:col-span-2" : ""}`}
                placeholder={field.replace(/([A-Z])/g, " $1")}
                value={form[field]}
                onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
              />
            ))}
            <select className="input md:col-span-2" value={form.paymentMethod} onChange={(event) => setForm((current) => ({ ...current, paymentMethod: event.target.value }))}>
              <option value="dummy">Dummy payment</option>
              <option value="stripe">Stripe-ready flow</option>
            </select>
          </div>
          <button type="submit" className="btn-primary mt-6 w-full justify-center">
            Place order
          </button>
        </form>

        <div className="panel h-fit p-6">
          <p className="eyebrow">Order summary</p>
          <div className="space-y-3 text-sm text-stone-600">
            {(cart.items || []).map((item) => (
              <div key={item.product?._id || item.product} className="flex justify-between gap-4">
                <span>{item.product?.name || item.snapshot?.name} x {item.quantity}</span>
                <span>Rs. {((item.product?.price || item.snapshot?.price || 0) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-semibold text-earth-bark">
              <span>Subtotal</span>
              <span>Rs. {subtotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
