import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

function Orders() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const endpoint = user.role === "seller" ? "/orders/seller" : user.role === "admin" ? "/admin/orders" : "/orders/my";
    api.get(endpoint).then((response) => setOrders(response.data.data));
  }, [user.role]);

  return (
    <section className="shell pt-8">
      <div className="panel p-6">
        <p className="eyebrow">Orders</p>
        <h1 className="section-title">{user.role === "seller" ? "Orders for your products" : "Your order history"}</h1>
        {searchParams.get("order") && <div className="mt-4 badge">Latest order: {searchParams.get("order")}</div>}
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="rounded-[24px] border border-white/60 bg-white/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xl font-semibold text-earth-bark">Order #{order._id.slice(-6)}</div>
                  <div className="text-sm text-stone-500">{new Date(order.createdAt).toLocaleString()}</div>
                </div>
                <div className="badge">{order.status}</div>
              </div>
              <div className="mt-4 space-y-2 text-sm text-stone-600">
                {order.orderItems.map((item) => (
                  <div key={`${order._id}-${item.product?._id || item.product}`} className="flex justify-between gap-4">
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <span>
                      Rs. {(item.price * item.quantity).toFixed(2)} {user.role === "seller" ? `• ${item.sellerOrderStatus}` : ""}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm font-semibold text-earth-bark">Total: Rs. {order.totalPrice}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Orders;
