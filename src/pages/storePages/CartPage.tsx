import { useState } from "react";
import { Modal, message } from "antd";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  clearCart,
  removeFromCart,
  updateCartQuantity,
} from "../../store/slices/cartSlice";

const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 5;

const CartPage = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const [checkoutDone, setCheckoutDone] = useState(false);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    setCheckoutDone(true);
    dispatch(clearCart());
    message.success("Order summary confirmed!");
  };

  if (items.length === 0 && !checkoutDone) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ShoppingBag size={30} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Your Cart is Empty</h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Looks like you have not added any products to your cart yet. Browse our
          catalog to discover great deals.
        </p>
        <Link
          to="/productStore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <span>Browse Products</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Modal
        open={checkoutDone}
        onCancel={() => setCheckoutDone(false)}
        footer={null}
        centered
      >
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Thank You for Your Order!
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Your cart items have been recorded. Continue exploring more products
            or manage your saved favorites.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              to="/productStore"
              onClick={() => setCheckoutDone(false)}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </Modal>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {totalCount} {totalCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            dispatch(clearCart());
            message.info("Cart cleared");
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          <Trash2 size={14} />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition hover:border-slate-300 sm:flex-row sm:items-center"
            >
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-2">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Package className="h-8 w-8 text-slate-300" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {item.categoryName && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {item.categoryName}
                    </span>
                  )}
                  {item.colorName && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-slate-300"
                        style={{
                          backgroundColor: item.colorHex || "#CBD5E1",
                        }}
                      />
                      {item.colorName}
                    </span>
                  )}
                </div>

                <h3 className="truncate text-base font-semibold text-slate-900">
                  {item.name}
                </h3>

                <p className="text-sm font-bold text-blue-600">
                  ${Number(item.price).toFixed(2)}
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    ({item.stock} available)
                  </span>
                </p>
              </div>

              {/* Quantity & Actions */}
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                    onClick={() =>
                      dispatch(
                        updateCartQuantity({
                          key: item.key,
                          quantity: item.quantity - 1,
                        })
                      )
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= item.stock}
                    aria-label="Increase quantity"
                    onClick={() =>
                      dispatch(
                        updateCartQuantity({
                          key: item.key,
                          quantity: item.quantity + 1,
                        })
                      )
                    }
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="text-right">
                  <p className="m-0 text-sm font-bold text-slate-900">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => dispatch(removeFromCart(item.key))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <div className="mt-5 space-y-3 border-b border-slate-100 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({totalCount} items)</span>
              <span className="font-semibold text-slate-900">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-semibold text-emerald-600">
                {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-700">
                Add ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for
                free shipping!
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-base font-bold text-slate-900">Total</span>
            <span className="text-2xl font-extrabold text-blue-600">
              ${total.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 active:scale-[0.98]"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={16} />
          </button>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Secure checkout &amp; 7-day return policy</span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
