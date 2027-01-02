import { useCallback, useEffect, useMemo, useState } from "react";
import { Popconfirm, Tag, message } from "antd";
import {
  CheckCircle2,
  Eye,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useRealtimeUpdates } from "../../../hooks/useRealtimeUpdates";
import type { OrderSummary } from "../../../model/ModelOrders";
import { OrderService } from "../../../services/OrderService ";
import { extractApiErrorMessage } from "../../../utils/apiError";
import OrderDetailModal from "../../adminPages/order/OrderDetailModal";

const STATUS_TAG_COLOR: Record<string, string> = {
  Pending: "gold",
  Confirmed: "blue",
  Shipped: "cyan",
  Delivered: "green",
  Completed: "purple",
  Cancelled: "red",
};

const FILTER_TABS = [
  "ALL",
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Completed",
] as const;

const MyOrdersPage = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [receivingId, setReceivingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [detailOrderId, setDetailOrderId] = useState<number | null>(null);

  const fetchMyOrders = useCallback(async (silent = false) => {
    if (!user?.id) return;
    try {
      if (!silent) setLoading(true);
      const res = await OrderService.getOrdersByUserId(user.id);
      if (res.success) {
        setOrders(res.data ?? []);
      } else if (!silent) {
        message.error(res.message || "Failed to load your orders");
      }
    } catch (err) {
      if (!silent) {
        message.error(extractApiErrorMessage(err, "Failed to load your orders"));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      void fetchMyOrders();
    }
  }, [isAuthenticated, user?.id, fetchMyOrders]);

  useRealtimeUpdates((evt) => {
    if (
      evt.type === "order_updated" &&
      user?.id &&
      (evt.userId ?? "").toLowerCase() === user.id.toLowerCase()
    ) {
      void fetchMyOrders(true);
    }
  });

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleConfirmReceived = async (orderId: number) => {
    if (!user?.id) return;
    try {
      setReceivingId(orderId);
      const res = await OrderService.receiveOrder(orderId, {
        changedBy: user.id,
      });
      if (res.success) {
        message.success("Order receipt confirmed!");
        await fetchMyOrders();
      } else {
        message.error(res.message || "Failed to confirm receipt");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to confirm receipt"));
    } finally {
      setReceivingId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white px-6 py-16 text-center shadow-2xs">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ShoppingBag size={30} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Sign in to View Your Orders
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          Track your order status, inspect order details, and confirm deliveries
          after signing in.
        </p>
        <button
          type="button"
          onClick={() => navigate("/login", { state: { from: location } })}
          className="mt-6 cursor-pointer rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrderDetailModal
        open={Boolean(detailOrderId)}
        orderId={detailOrderId}
        onClose={() => setDetailOrderId(null)}
      />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Order History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your purchases and confirm deliveries
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void fetchMyOrders()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {tab === "ALL" ? "All Orders" : tab}
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100"
            />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Package className="mb-3 h-12 w-12 text-slate-300" />
          <h2 className="text-lg font-semibold text-slate-900">
            No orders found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {statusFilter === "ALL"
              ? "You have not placed any orders yet."
              : `You have no orders with status "${statusFilter}".`}
          </p>
          <Link
            to="/productStore"
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300 sm:flex-row sm:items-center"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-base font-bold text-slate-900">
                    {order.orderNumber}
                  </span>
                  <p className="text-xs text-slate-500">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-slate-500">Order : </span>
                    <Tag className="!m-0" color={STATUS_TAG_COLOR[order.status] ?? "default"}>
                      {order.status}
                    </Tag>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-slate-500">Payment : </span>
                    <Tag className="!m-0" color={order.paymentStatus === "Paid" ? "green" : "orange"}>
                      {order.paymentStatus}
                    </Tag>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                <div className="mr-2 text-left sm:text-right">
                  <p className="text-xs text-slate-400">Total Amount</p>
                  <p className="text-lg font-extrabold text-blue-600">
                    ${Number(order.totalAmount).toFixed(2)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailOrderId(order.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <Eye size={14} />
                  <span>Details</span>
                </button>

                {order.status === "Shipped" && (
                  <Popconfirm
                    title="Confirm you received this order?"
                    onConfirm={() => void handleConfirmReceived(order.id)}
                  >
                    <button
                      type="button"
                      disabled={receivingId === order.id}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 size={14} />
                      <span>
                        {receivingId === order.id
                          ? "Confirming..."
                          : "Confirm Received"}
                      </span>
                    </button>
                  </Popconfirm>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
