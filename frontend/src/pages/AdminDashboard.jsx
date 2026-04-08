import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import api from "../lib/api";

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadData = async () => {
    const [analyticsRes, usersRes, sellersRes, ordersRes] = await Promise.all([
      api.get("/admin/analytics"),
      api.get("/admin/users"),
      api.get("/admin/sellers"),
      api.get("/admin/orders"),
    ]);
    setAnalytics(analyticsRes.data.data);
    setUsers(usersRes.data.data);
    setSellers(sellersRes.data.data);
    setOrders(ordersRes.data.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateSellerStatus = async (sellerId, sellerStatus) => {
    try {
      await api.put(`/admin/sellers/${sellerId}/status`, { sellerStatus });
      toast.success("Seller status updated");
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update seller");
    }
  };

  return (
    <section className="shell pt-8">
      <div className="space-y-6">
        <div>
          <p className="eyebrow">Admin command center</p>
          <h1 className="section-title">Moderate sellers, track orders, and watch marketplace metrics.</h1>
        </div>

        {analytics && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              ["Users", analytics.totalUsers],
              ["Sellers", analytics.totalSellers],
              ["Approved sellers", analytics.approvedSellers],
              ["Products", analytics.totalProducts],
              ["Revenue", `Rs. ${analytics.totalRevenue.toFixed(2)}`],
            ].map(([label, value]) => (
              <div key={label} className="panel p-5">
                <div className="text-xs uppercase tracking-[0.25em] text-stone-500">{label}</div>
                <div className="mt-3 text-3xl font-bold text-earth-bark">{value}</div>
              </div>
            ))}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="panel p-6">
            <h2 className="text-3xl font-semibold text-earth-bark">Seller approvals</h2>
            <div className="mt-5 space-y-4">
              {sellers.map((seller) => (
                <div key={seller._id} className="rounded-[24px] border border-white/60 bg-white/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-lg font-semibold text-earth-bark">{seller.name}</div>
                      <div className="text-sm text-stone-500">{seller.email}</div>
                      <div className="text-sm text-stone-600">{seller.artisanProfile?.story}</div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="btn-secondary" onClick={() => updateSellerStatus(seller._id, "approved")}>
                        Approve
                      </button>
                      <button type="button" className="btn-secondary" onClick={() => updateSellerStatus(seller._id, "rejected")}>
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <h2 className="text-3xl font-semibold text-earth-bark">Users</h2>
            <div className="mt-5 space-y-3">
              {users.map((user) => (
                <div key={user._id} className="flex items-center justify-between rounded-[20px] border border-white/60 bg-white/60 px-4 py-3 text-sm">
                  <div>
                    <div className="font-semibold text-earth-bark">{user.name}</div>
                    <div className="text-stone-500">{user.email}</div>
                  </div>
                  <span className="badge">{user.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel p-6">
          <h2 className="text-3xl font-semibold text-earth-bark">Orders overview</h2>
          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-stone-500">
                <tr>
                  <th className="py-3">Order</th>
                  <th className="py-3">Customer</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-t border-white/60">
                    <td className="py-3 font-semibold text-earth-bark">{order._id.slice(-6)}</td>
                    <td className="py-3">{order.user?.name}</td>
                    <td className="py-3">{order.status}</td>
                    <td className="py-3">Rs. {order.totalPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminDashboard;
