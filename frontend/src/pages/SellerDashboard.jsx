import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import api, { uploadApi } from "../lib/api";

const initialForm = {
  name: "",
  description: "",
  category: "Handicrafts",
  subcategory: "",
  price: "",
  compareAtPrice: "",
  stockQuantity: "",
  images: [],
  materials: "",
  tags: "",
  featured: false,
  isActive: true,
};

function SellerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const loadData = async () => {
    const [productsRes, ordersRes] = await Promise.all([api.get("/products/mine"), api.get("/orders/seller")]);
    setProducts(productsRes.data.data);
    setOrders(ordersRes.data.data);
  };

  useEffect(() => {
    if (user?.sellerStatus === "approved") {
      loadData();
    }
  }, [user?.sellerStatus]);

  const stats = useMemo(() => {
    const revenue = orders.reduce((total, order) => total + Number(order.totalPrice || 0), 0);
    return [
      ["Products", products.length],
      ["Orders", orders.length],
      ["Revenue", `Rs. ${revenue.toFixed(2)}`],
    ];
  }, [products, orders]);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const payload = new FormData();
    payload.append("image", file);
    const response = await uploadApi.post("/uploads", payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    setForm((current) => ({
      ...current,
      images: [...current.images, response.data.data.url],
    }));
    toast.success("Image uploaded");
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: Number(form.compareAtPrice || 0),
      stockQuantity: Number(form.stockQuantity),
      materials: form.materials.split(",").map((item) => item.trim()).filter(Boolean),
      tags: form.tags.split(",").map((item) => item.trim()).filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product created");
      }
      resetForm();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save product");
    }
  };

  const editProduct = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      subcategory: product.subcategory || "",
      price: product.price,
      compareAtPrice: product.compareAtPrice || "",
      stockQuantity: product.stockQuantity,
      images: product.images || [],
      materials: product.materials?.join(", ") || "",
      tags: product.tags?.join(", ") || "",
      featured: product.featured,
      isActive: product.isActive,
    });
  };

  const deleteProduct = async (productId) => {
    await api.delete(`/products/${productId}`);
    toast.success("Product removed");
    loadData();
  };

  const updateItemStatus = async (orderId, productId, sellerOrderStatus) => {
    await api.put(`/orders/${orderId}/items/${productId}/status`, { sellerOrderStatus });
    toast.success("Order status updated");
    loadData();
  };

  if (user?.sellerStatus !== "approved") {
    return (
      <section className="shell pt-8">
        <div className="panel p-8">
          <p className="eyebrow">Seller status</p>
          <h1 className="section-title">Your artisan account is {user?.sellerStatus}.</h1>
          <p className="mt-4 text-sm text-stone-600">
            Admin approval is required before you can publish products. You can still complete your profile from the account page.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="shell pt-8">
      <div className="space-y-6">
        <div>
          <p className="eyebrow">Seller studio</p>
          <h1 className="section-title">Manage your products, stock, and fulfillment.</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(([label, value]) => (
            <div key={label} className="panel p-5">
              <div className="text-xs uppercase tracking-[0.25em] text-stone-500">{label}</div>
              <div className="mt-3 text-3xl font-bold text-earth-bark">{value}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <form className="panel p-6" onSubmit={submitProduct}>
            <h2 className="text-3xl font-semibold text-earth-bark">{editingId ? "Edit product" : "Add a new product"}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <input className="input md:col-span-2" placeholder="Name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
              <textarea className="input md:col-span-2 min-h-[140px]" placeholder="Description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
              <select className="input" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}>
                {["Handicrafts", "Jewelry", "Textiles", "Paintings", "Sculptures", "Pottery", "Home Decor"].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <input className="input" placeholder="Subcategory" value={form.subcategory} onChange={(event) => setForm((current) => ({ ...current, subcategory: event.target.value }))} />
              <input className="input" type="number" placeholder="Price" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
              <input className="input" type="number" placeholder="Compare at price" value={form.compareAtPrice} onChange={(event) => setForm((current) => ({ ...current, compareAtPrice: event.target.value }))} />
              <input className="input" type="number" placeholder="Stock quantity" value={form.stockQuantity} onChange={(event) => setForm((current) => ({ ...current, stockQuantity: event.target.value }))} />
              <input className="input" placeholder="Materials (comma separated)" value={form.materials} onChange={(event) => setForm((current) => ({ ...current, materials: event.target.value }))} />
              <input className="input md:col-span-2" placeholder="Tags (comma separated)" value={form.tags} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))} />
              <input className="input md:col-span-2" type="file" accept="image/*" onChange={handleUpload} />
              <div className="md:col-span-2 flex flex-wrap gap-2">
                {form.images.map((image) => (
                  <img key={image} src={image} alt="Uploaded product" className="h-16 w-16 rounded-2xl object-cover" />
                ))}
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button type="submit" className="btn-primary">
                {editingId ? "Update product" : "Create product"}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <div className="space-y-6">
            <div className="panel p-6">
              <h2 className="text-3xl font-semibold text-earth-bark">Your listings</h2>
              <div className="mt-5 space-y-4">
                {products.map((product) => (
                  <div key={product._id} className="rounded-[24px] border border-white/60 bg-white/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-lg font-semibold text-earth-bark">{product.name}</div>
                        <div className="text-sm text-stone-500">
                          Rs. {product.price} • {product.stockQuantity} in stock
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" className="btn-secondary" onClick={() => editProduct(product)}>
                          Edit
                        </button>
                        <button type="button" className="btn-secondary" onClick={() => deleteProduct(product._id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel p-6">
              <h2 className="text-3xl font-semibold text-earth-bark">Related orders</h2>
              <div className="mt-5 space-y-4">
                {orders.map((order) => (
                  <div key={order._id} className="rounded-[24px] border border-white/60 bg-white/60 p-4">
                    <div className="text-sm text-stone-500">Customer: {order.user?.name}</div>
                    <div className="mt-3 space-y-3">
                      {order.orderItems.map((item) => (
                        <div key={`${order._id}-${item.product}`} className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-earth-bark">{item.name}</div>
                            <div className="text-sm text-stone-500">
                              Qty {item.quantity} • Rs. {item.price}
                            </div>
                          </div>
                          <select className="input min-w-[170px]" value={item.sellerOrderStatus} onChange={(event) => updateItemStatus(order._id, item.product, event.target.value)}>
                            {["Pending", "Processing", "Shipped", "Delivered"].map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SellerDashboard;
