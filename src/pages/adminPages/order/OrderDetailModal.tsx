import { useCallback, useEffect, useState } from "react";
import { Modal, Spin, Table, Tag, Timeline, message } from "antd";
import type { TableColumnsType } from "antd";
import { Check, CreditCard, MapPin, XCircle } from "lucide-react";
import { useRealtimeUpdates } from "../../../hooks/useRealtimeUpdates";
import type { OrderDetail } from "../../../model/ModelOrders";
import { OrderService } from "../../../services/OrderService ";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface OrderDetailModalProps {
  open: boolean;
  orderId: number | null;
  onClose: () => void;
}

const STATUS_COLOR: Record<string, string> = {
  Pending: "gold",
  Confirmed: "blue",
  Shipped: "cyan",
  Delivered: "green",
  Completed: "green",
  Cancelled: "red",
};

const STEPS = ["Pending", "Confirmed", "Shipped", "Delivered", "Completed"];

const money = (value: unknown) =>
  `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const CARD = "rounded-2xl border border-slate-200/80 bg-white p-4";
const HEADING = "mb-3 text-sm font-semibold text-slate-800";

const OrderDetailModal = ({ open, orderId, onClose }: OrderDetailModalProps) => {
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);

  const loadDetail = useCallback(async (silent = false) => {
    if (!orderId) return;
    try {
      if (!silent) setLoading(true);
      const res = await OrderService.getOrderById(orderId);
      if (res.success && res.data) {
        setDetail(res.data);
      } else if (!silent) {
        message.error(res.message || "Failed to load order details");
      }
    } catch (err) {
      if (!silent) {
        message.error(extractApiErrorMessage(err, "Failed to load order details"));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (open && orderId) void loadDetail();
  }, [open, orderId, loadDetail]);

  useRealtimeUpdates((evt) => {
    if (open && orderId && evt.type === "order_updated" && evt.data?.id === orderId) {
      void loadDetail(true);
    }
  });

  const itemColumns: TableColumnsType<OrderDetail["items"][number]> = [
    {
      title: "Product",
      dataIndex: "phoneNameSnapshot",
      key: "phoneNameSnapshot",
      render: (name: string) => <span className="font-medium text-slate-800">{name}</span>,
    },
    { title: "Unit Price", dataIndex: "unitPrice", key: "unitPrice", align: "right", render: money },
    {
      title: "Qty",
      dataIndex: "quantity",
      key: "quantity",
      align: "center",
      render: (qty: number) => (
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">×{qty}</span>
      ),
    },
    {
      title: "Total",
      dataIndex: "lineTotal",
      key: "lineTotal",
      align: "right",
      render: (val: number) => <span className="font-semibold">{money(val)}</span>,
    },
  ];

  const current = detail ? STEPS.indexOf(detail.status) : -1;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={780}
      centered
      destroyOnHidden
      title="Order Details"
    >
      {loading ? (
        <div className="flex justify-center py-16">
          <Spin size="large" />
        </div>
      ) : detail ? (
        <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1 pt-2">
          {/* Header */}
          <div className="rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 p-5 text-white">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xl font-bold tracking-tight">{detail.orderNumber}</div>
                <div className="text-xs text-blue-100">
                  {new Date(detail.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{money(detail.totalAmount)}</div>
                <div className="mt-1 flex justify-end gap-1">
                  <Tag color={STATUS_COLOR[detail.status] ?? "default"} className="m-0!">
                    {detail.status}
                  </Tag>
                  <Tag color={detail.paymentStatus === "Paid" ? "green" : "orange"} className="m-0!">
                    {detail.paymentStatus}
                  </Tag>
                </div>
              </div>
            </div>
          </div>

          {/* Progress */}
          {detail.status === "Cancelled" ? (
            <div className="flex items-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-600">
              <XCircle size={18} /> This order was cancelled
            </div>
          ) : current >= 0 ? (
            <ol className={`${CARD} flex`}>
              {STEPS.map((step, i) => (
                <li key={step} className="relative flex flex-1 flex-col items-center gap-1.5">
                  {i > 0 && (
                    <span
                      className={`absolute right-1/2 top-3.5 h-0.5 w-full ${i <= current ? "bg-blue-600" : "bg-slate-200"}`}
                    />
                  )}
                  <span
                    className={`relative flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      i <= current ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {i <= current ? <Check size={14} /> : i + 1}
                  </span>
                  <span className={`text-[11px] ${i <= current ? "font-semibold text-slate-800" : "text-slate-400"}`}>
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}

          {/* Address */}
          <div className={`${CARD} flex gap-3`}>
            <MapPin size={18} className="shrink-0 text-blue-600" />
            <div className="text-sm">
              <div className="font-semibold text-slate-800">Shipping Address</div>
              <div className="text-slate-500">{detail.addressSnapshot || "-"}</div>
            </div>
          </div>

          {/* Items + summary */}
          <div className={CARD}>
            <h4 className={HEADING}>Order Items ({detail.items?.length ?? 0})</h4>
            <Table
              rowKey="id"
              columns={itemColumns}
              dataSource={detail.items ?? []}
              pagination={false}
              size="small"
              scroll={{ x: "max-content" }}
            />
            <div className="ml-auto mt-4 max-w-xs space-y-1.5 text-sm text-slate-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(detail.subTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span>{money(detail.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>-{money(detail.discountAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="text-blue-600">{money(detail.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Payments */}
          {detail.payments?.length > 0 && (
            <div className={CARD}>
              <h4 className={HEADING}>Payment Info</h4>
              <div className="space-y-2">
                {detail.payments.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                    <CreditCard size={18} className="text-blue-600" />
                    <div className="mr-auto">
                      <div className="font-semibold text-slate-800">{p.provider}</div>
                      {p.transactionRef && (
                        <div className="break-all text-xs text-slate-500">Ref: {p.transactionRef}</div>
                      )}
                    </div>
                    <span className="font-bold text-slate-900">{money(p.amount)}</span>
                    <Tag color={p.status === "Settled" ? "green" : "gold"}>{p.status}</Tag>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          {detail.statusHistories?.length > 0 && (
            <div className={`${CARD} pb-0`}>
              <h4 className={HEADING}>Status History</h4>
              <Timeline
                items={detail.statusHistories.map((h) => ({
                  color: STATUS_COLOR[h.newStatus] === "red" ? "red" : "blue",
                  children: (
                    <div>
                      <div className="text-sm font-semibold text-slate-800">
                        {h.oldStatus ? `${h.oldStatus} → ` : ""}
                        {h.newStatus}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(h.changedAt).toLocaleString()}
                      </div>
                    </div>
                  ),
                }))}
              />
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
};

export default OrderDetailModal;