import { useState } from "react";
import { Modal, message } from "antd";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  MapPin,
  Package,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { CartApiService } from "../../services/CartApiService";
import { OrderService } from "../../services/OrderService ";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { clearCart } from "../../store/slices/cartSlice";
import { extractApiErrorMessage } from "../../utils/apiError";

type DeliveryOption = "standard" | "express";
type PaymentOption = "COD" | "ABA_QR";

const DELIVERY_OPTIONS: {
  id: DeliveryOption;
  label: string;
  eta: string;
  fee: number;
}[] = [
  { id: "standard", label: "Standard Delivery", eta: "2 - 3 days", fee: 5 },
  { id: "express", label: "Express Delivery", eta: "Same day / 24h", fee: 10 },
];

const CheckoutPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const items = useAppSelector((state) => state.cart.items);

  // 1. Address Info
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("Phnom Penh");
  const [country, setCountry] = useState("Cambodia");

  // 2. Delivery & 3. Payment
  const [delivery, setDelivery] = useState<DeliveryOption>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentOption>("COD");

  // State សម្រាប់ដំណាក់កាល QR Payment (Modal លោតតែពេលបង្ហាញ QR)
  const [submitting, setSubmitting] = useState(false);
  const [qrStepOrder, setQrStepOrder] = useState<{
    id: number;
    orderNumber: string;
    totalAmount: number;
  } | null>(null);
  const [transactionRef, setTransactionRef] = useState("");
  const [completedOrderNumber, setCompletedOrderNumber] = useState<string | null>(
    null
  );

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const shippingFee =
    DELIVERY_OPTIONS.find((d) => d.id === delivery)?.fee ?? 5;
  const totalAmount = subtotal + shippingFee;

  const closeQrModal = () => {
    setQrStepOrder(null);
    setTransactionRef("");
  };

  // បង្ហាញផ្ទាំង Order Success ពេល Order ជោគជ័យ
  if (completedOrderNumber) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-2xs">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={36} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Thank You for Your Order!
        </h1>
        <p className="mt-2 inline-block rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-700">
          Order Number: {completedOrderNumber}
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Your order has been placed successfully. We will process and deliver
          your items soon.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/ordersStore"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
          >
            View My Orders
          </Link>
          <Link
            to="/productStore"
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // បើ Cart ទទេ
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ShoppingBag size={30} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Your Cart is Empty</h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/productStore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <span>Browse Products</span>
        </Link>
      </div>
    );
  }

  // ជំហានទី 1: Sync Cart ទៅ Backend + បង្កើត Order
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !user?.id) {
      message.warning("Please sign in first to place an order.");
      navigate("/login", { state: { from: location } });
      return;
    }
    if (!recipientName.trim() || !phone.trim() || !addressLine.trim()) {
      message.warning("Please fill in recipient name, phone, and address.");
      return;
    }

    try {
      setSubmitting(true);

      // Sync CartItems ទៅ Backend Cart សិន (OrderService អានពី DB)
      for (const item of items) {
        await CartApiService.addToCart({
          userId: user.id,
          productId: item.productId,
          quantity: item.quantity,
        });
      }

      // បង្កើត Order
      const res = await OrderService.placeOrder({
        userId: user.id,
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        country: country.trim(),
        paymentMethod,
        shippingFee,
        discountAmount: 0,
      });

      if (!res.success || !res.data) {
        message.error(res.message || "Failed to place order");
        return;
      }

      // បើជ្រើស Pay on Delivery -> Order Success ភ្លាម
      if (paymentMethod === "COD") {
        message.success(`Order ${res.data.orderNumber} placed successfully!`);
        dispatch(clearCart());
        setCompletedOrderNumber(res.data.orderNumber);
        return;
      }

      // បើជ្រើស Pay on QR ABA -> បើក Modal បង្ហាញ QR ឲ្យបង់ប្រាក់សិន
      setQrStepOrder({
        id: res.data.id,
        orderNumber: res.data.orderNumber,
        totalAmount: res.data.totalAmount,
      });
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Checkout failed"));
    } finally {
      setSubmitting(false);
    }
  };

  // ជំហានទី 2 (សម្រាប់ QR ABA): ទាល់តែ Pay Success ទើប Order Success
  const handleConfirmQrPayment = async () => {
    if (!qrStepOrder) return;

    try {
      setSubmitting(true);
      const res = await OrderService.settlePayment({
        orderId: qrStepOrder.id,
        transactionRef: transactionRef.trim() || undefined,
      });

      if (res.success) {
        message.success("ABA QR Payment successful! Order confirmed.");
        const orderNo = qrStepOrder.orderNumber;
        closeQrModal();
        dispatch(clearCart());
        setCompletedOrderNumber(orderNo);
      } else {
        message.error(res.message || "Payment verification failed.");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Payment failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Modal លោតសម្រាប់បង្ហាញ QR ABA តែប៉ុណ្ណោះ */}
      <Modal
        open={Boolean(qrStepOrder)}
        onCancel={closeQrModal}
        footer={null}
        width={460}
        centered
        destroyOnHidden
        title="Pay with ABA KHQR"
      >
        {qrStepOrder && (
          <div className="space-y-4 pt-2 text-center">
            <div className="mx-auto flex w-fit flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
                ABA Bank • KHQR
              </span>

              <div className="my-4 flex h-48 w-48 items-center justify-center rounded-xl border-2 border-dashed border-sky-300 bg-white">
                <QrCode className="h-32 w-32 text-slate-800" />
              </div>

              <p className="text-xs text-slate-500">
                Order:{" "}
                <span className="font-semibold text-slate-700">
                  {qrStepOrder.orderNumber}
                </span>
              </p>
              <p className="mt-1 text-2xl font-extrabold text-blue-600">
                ${Number(qrStepOrder.totalAmount).toFixed(2)}
              </p>
            </div>

            <div className="text-left">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Transaction Reference (Optional)
              </label>
              <input
                type="text"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="e.g. ABA-8849201"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={closeQrModal}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmQrPayment}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 size={17} />
                <span>
                  {submitting ? "Verifying..." : "I Have Paid (Confirm)"}
                </span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/cartStore"
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft size={14} />
            <span>Back to Cart</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Checkout
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Enter your shipping address, choose delivery and payment method.
          </p>
        </div>
      </div>

      {/* Main Checkout Form + Order Summary */}
      <form onSubmit={handlePlaceOrder} className="grid gap-6 lg:grid-cols-3">
        {/* Left: Address, Delivery & Payment */}
        <div className="space-y-5 lg:col-span-2">
          {/* 1. Address Info */}
          <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <MapPin size={18} className="text-blue-600" />
              <span>1. Shipping Address</span>
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Recipient Name *"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Street / House No. / Sangkat *"
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="City / Province"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </section>

          {/* 2. Delivery Method */}
          <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Truck size={18} className="text-blue-600" />
              <span>2. Delivery Method</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {DELIVERY_OPTIONS.map((opt) => {
                const active = delivery === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDelivery(opt.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition ${
                      active
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {opt.label}
                      </p>
                      <p className="text-xs text-slate-500">{opt.eta}</p>
                    </div>
                    <span className="text-sm font-bold text-blue-600">
                      ${opt.fee.toFixed(2)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldCheck size={18} className="text-blue-600" />
              <span>3. Payment Method</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("COD")}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  paymentMethod === "COD"
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Banknote size={20} className="text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Pay on Delivery
                  </p>
                  <p className="text-xs text-slate-500">Cash when delivered</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("ABA_QR")}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  paymentMethod === "ABA_QR"
                    ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <QrCode size={20} className="text-sky-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Pay on QR ABA
                  </p>
                  <p className="text-xs text-slate-500">Scan KHQR to confirm</p>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <div className="mt-4 max-h-60 space-y-3 overflow-y-auto border-b border-slate-100 pb-4">
            {items.map((item) => (
              <div key={item.key} className="flex items-center gap-3 text-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 p-1">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Package className="h-5 w-5 text-slate-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-800">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity} × ${Number(item.price).toFixed(2)}
                  </p>
                </div>
                <span className="font-semibold text-slate-900">
                  ${(Number(item.price) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span className="font-semibold text-slate-900">
                ${shippingFee.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-base font-bold text-slate-900">Total</span>
            <span className="text-2xl font-extrabold text-blue-600">
              ${totalAmount.toFixed(2)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full cursor-pointer items-center justify-center rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50"
          >
            {submitting
              ? "Processing..."
              : paymentMethod === "ABA_QR"
                ? "Continue to ABA QR"
                : "Place Order"}
          </button>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;
