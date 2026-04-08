import { Link } from "react-router-dom";

import { useStore } from "../context/StoreContext";

function Cart() {
  const { cart, saveCartItem, removeCartItem } = useStore();
  const items = cart.items || [];
  const subtotal = items.reduce((total, item) => total + item.quantity * (item.product?.price || item.snapshot?.price || 0), 0);

  return (
    <section className="shell pt-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="panel p-6">
          <p className="eyebrow">Cart</p>
          <h1 className="section-title">Your selected pieces</h1>
          <div className="mt-6 space-y-4">
            {items.map((item) => (
              <div key={item.product?._id || item.product} className="flex flex-col gap-4 rounded-[24px] border border-white/60 bg-white/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <img src={item.product?.images?.[0] || item.snapshot?.image} alt={item.product?.name || item.snapshot?.name} className="h-20 w-20 rounded-2xl object-cover" />
                  <div>
                    <div className="text-lg font-semibold text-earth-bark">{item.product?.name || item.snapshot?.name}</div>
                    <div className="text-sm text-stone-500">Rs. {item.product?.price || item.snapshot?.price}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    className="input w-24"
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) => saveCartItem(item.product?._id || item.product, Number(event.target.value))}
                  />
                  <button type="button" className="btn-secondary" onClick={() => removeCartItem(item.product?._id || item.product)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel h-fit p-6">
          <p className="eyebrow">Summary</p>
          <div className="space-y-3 text-sm text-stone-600">
            <div className="flex justify-between">
              <span>Items</span>
              <span>{items.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>Rs. {subtotal.toFixed(2)}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-primary mt-6 w-full justify-center">
            Proceed to checkout
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Cart;
