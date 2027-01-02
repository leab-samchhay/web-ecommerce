import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Popconfirm, Select, Space, Table, Tag, message, notification } from "antd";
import type { TableColumnsType } from "antd";
import { CheckCircle2, CreditCard, Eye, RotateCcw, Truck } from "lucide-react";
import AdminTableShell from "../../../components/admin/AdminTableShell";
import { useAuth } from "../../../context/AuthContext";
import { useRealtimeUpdates } from "../../../hooks/useRealtimeUpdates";
import type { OrderSummary } from "../../../model/ModelOrders";
import { OrderService } from "../../../services/OrderService ";
import { extractApiErrorMessage } from "../../../utils/apiError";
import OrderDetailModal from "./OrderDetailModal";

const STATUS_TAG_COLOR: Record<string, string> = {
  Pending: "gold",
  Confirmed: "blue",
  Shipped: "cyan",
  Delivered: "green",
  Completed: "purple",
  Cancelled: "red",
};

const ORDER_STATUS_OPTIONS = [
  { label: "All Statuses", value: "ALL" },
  { label: "Pending", value: "Pending" },
  { label: "Confirmed", value: "Confirmed" },
  { label: "Shipped", value: "Shipped" },
  { label: "Delivered", value: "Delivered" },
  { label: "Completed", value: "Completed" },
];

const OrderListPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [detailOrderId, setDetailOrderId] = useState<number | null>(null);

  const fetchOrders = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const statusParam = statusFilter === "ALL" ? undefined : statusFilter;
      const res = await OrderService.getAllOrdersForAdmin(statusParam);
      if (res.success) {
        setOrders(res.data ?? []);
      } else if (!silent) {
        message.error(res.message || "Failed to load orders");
      }
    } catch (err) {
      if (!silent) {
        message.error(extractApiErrorMessage(err, "Failed to load orders"));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  useRealtimeUpdates((evt) => {
    if (evt.type === "order_updated") {
      void fetchOrders(true);
      if (evt.data?.status === "Pending" && evt.data?.orderNumber) {
        notification.info({
          message: "New Customer Order",
          description: `Order ${evt.data.orderNumber} was just placed.`,
          placement: "topRight",
        });
      }
    }
  });

  const filteredOrders = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    if (!keyword) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(keyword) ||
        (o.addressSnapshot ?? "").toLowerCase().includes(keyword) ||
        o.status.toLowerCase().includes(keyword)
    );
  }, [orders, searchText]);

  const pagedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage, pageSize]);

  const handleConfirm = async (orderId: number) => {
    if (!user?.id) return;
    try {
      setActionLoadingId(orderId);
      const res = await OrderService.confirmOrder(orderId, {
        changedBy: user.id,
      });
      if (res.success) {
        message.success("Order confirmed and stock updated!");
        await fetchOrders();
      } else {
        message.error(res.message || "Failed to confirm order");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to confirm order"));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleShip = async (orderId: number) => {
    if (!user?.id) return;
    try {
      setActionLoadingId(orderId);
      const res = await OrderService.shipOrder(orderId, {
        changedBy: user.id,
      });
      if (res.success) {
        message.success("Order marked as Shipped!");
        await fetchOrders();
      } else {
        message.error(res.message || "Failed to ship order");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to ship order"));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSettlePayment = async (orderId: number) => {
    try {
      setActionLoadingId(orderId);
      const res = await OrderService.settlePayment({ orderId });
      if (res.success) {
        message.success("Payment marked as Paid!");
        await fetchOrders();
      } else {
        message.error(res.message || "Failed to settle payment");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to settle payment"));
    } finally {
      setActionLoadingId(null);
    }
  };

  const columns: TableColumnsType<OrderSummary> = [
    {
      title: "Order #",
      dataIndex: "orderNumber",
      width: 170,
      render: (num: string) => (
        <span className="font-semibold text-slate-900">{num}</span>
      ),
    },
    {
      title: "Customer / Address",
      dataIndex: "addressSnapshot",
      ellipsis: true,
      render: (addr?: string) => (
        <span className="text-slate-600">{addr || "-"}</span>
      ),
    },
    {
      title: "Total",
      dataIndex: "totalAmount",
      width: 115,
      align: "center",
      render: (val: number) => (
        <span className="font-bold text-slate-900">
          ${Number(val).toFixed(2)}
        </span>
      ),
    },
    {
      title: "Order Status",
      dataIndex: "status",
      width: 120,
      render: (status: string) => (
        <Tag color={STATUS_TAG_COLOR[status] ?? "default"}>{status}</Tag>
      ),
    },
    {
      title: "Payment",
      dataIndex: "paymentStatus",
      width: 110,
      render: (ps: string) => (
        <Tag color={ps === "Paid" ? "green" : "orange"}>{ps}</Tag>
      ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      width: 140,
      render: (dt: string) => (
        <span className="text-xs text-slate-500">
          {new Date(dt).toLocaleString()}
        </span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      width: 290,
      render: (_, record) => {
        const busy = actionLoadingId === record.id;
        return (
          <Space size="small" wrap>
            <Button
              size="small"
              icon={<Eye size={14} />}
              onClick={() => setDetailOrderId(record.id)}
            >
              View
            </Button>

            {record.status === "Pending" && (
              <Popconfirm
                title="Confirm this order?"
                description="Stock will be deducted for all items in this order."
                onConfirm={() => void handleConfirm(record.id)}
              >
                <Button
                  size="small"
                  type="primary"
                  loading={busy}
                  icon={<CheckCircle2 size={14} />}
                >
                  Confirm
                </Button>
              </Popconfirm>
            )}

            {record.status === "Confirmed" && (
              <Popconfirm
                title="Mark order as Shipped?"
                onConfirm={() => void handleShip(record.id)}
              >
                <Button
                  size="small"
                  loading={busy}
                  icon={<Truck size={14} />}
                  className="!border-cyan-500 !text-cyan-600 hover:!bg-cyan-50"
                >
                  Ship
                </Button>
              </Popconfirm>
            )}

            {record.paymentStatus !== "Paid" && (
              <Popconfirm
                title="Mark payment as Paid?"
                onConfirm={() => void handleSettlePayment(record.id)}
              >
                <Button
                  size="small"
                  loading={busy}
                  icon={<CreditCard size={14} />}
                  className="!border-emerald-500 !text-emerald-600 hover:!bg-emerald-50"
                >
                  Paid
                </Button>
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <OrderDetailModal
        open={Boolean(detailOrderId)}
        orderId={detailOrderId}
        onClose={() => setDetailOrderId(null)}
      />

      <AdminTableShell
        title="Customer Orders"
        subtitle="Review, confirm, ship, and settle payments for customer orders"
        searchValue={searchText}
        onSearchChange={(val) => {
          setSearchText(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search order #, address, status..."
        onRefresh={() => void fetchOrders()}
        refreshing={loading}
        filterBar={
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              options={ORDER_STATUS_OPTIONS}
              className="w-44"
            />
            {statusFilter !== "ALL" || searchText.trim() ? (
              <Button
                icon={<RotateCcw size={14} />}
                onClick={() => {
                  setStatusFilter("ALL");
                  setSearchText("");
                  setCurrentPage(1);
                }}
              >
                Reset
              </Button>
            ) : null}
          </div>
        }
        pagination={{
          current: currentPage,
          pageSize,
          total: filteredOrders.length,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          },
        }}
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={pagedOrders}
          loading={loading}
          pagination={false}
          tableLayout="fixed"
        />
      </AdminTableShell>
    </div>
  );
};

export default OrderListPage;
