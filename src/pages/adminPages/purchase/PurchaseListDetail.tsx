import React, { useEffect, useRef, useState } from "react";
import { Empty, Spin, Table, Tag, message } from "antd";
import type { TableColumnsType } from "antd";
import {
  ArrowDownLeft,
  Building2,
  Calendar,
  FileText,
  Hash,
  Mail,
  Package,
  Phone,
  Receipt,
} from "lucide-react";
import PurchaseStatusTag from "../../../components/admin/PurchaseStatusTag";
import type {
  PurchaseDetailModel,
  PurchaseModel,
  PurchaseStatus,
} from "../../../model/PurchaseModel";
import type { StockMovementModel } from "../../../model/StockMovementModel";
import { PurchaseService } from "../../../services/PurchaseService";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface PurchaseListDetailProps {
  open: boolean;
  purchaseId: number | null;
  onStatusLoaded?: (status: PurchaseStatus) => void;
}

const PurchaseListDetail: React.FC<PurchaseListDetailProps> = ({
  open,
  purchaseId,
  onStatusLoaded,
}) => {
  const [purchase, setPurchase] = useState<PurchaseModel | null>(null);
  const [movements, setMovements] = useState<StockMovementModel[]>([]);
  const [loading, setLoading] = useState(false);
  const onStatusLoadedRef = useRef(onStatusLoaded);

  useEffect(() => {
    onStatusLoadedRef.current = onStatusLoaded;
  }, [onStatusLoaded]);

  useEffect(() => {
    if (!open || !purchaseId) return;

    let cancelled = false;
    const loadDetail = async () => {
      try {
        setLoading(true);
        const [purchaseRes, movementRes] = await Promise.all([
          PurchaseService.getPurchaseById(purchaseId),
          PurchaseService.getPurchaseMovements(purchaseId),
        ]);

        if (cancelled) return;

        if (purchaseRes.data?.success !== false && purchaseRes.data?.data) {
          setPurchase(purchaseRes.data.data);
          onStatusLoadedRef.current?.(purchaseRes.data.data.status);
        } else {
          message.error(
            purchaseRes.data?.message || "Failed to load purchase detail"
          );
        }

        if (movementRes.data?.success !== false) {
          setMovements(movementRes.data.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          message.error(
            extractApiErrorMessage(err, "Failed to load purchase detail")
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [open, purchaseId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <Spin size="large" />
        <span className="text-sm text-slate-400">
          Loading purchase details...
        </span>
      </div>
    );
  }

  if (!open || !purchaseId || !purchase) {
    return (
      <div className="py-10">
        <Empty description="No purchase data found" />
      </div>
    );
  }

  const itemColumns: TableColumnsType<PurchaseDetailModel> = [
    {
      title: "Product",
      dataIndex: "productName",
      ellipsis: true,
      render: (name: string | null, record) => (
        <div className="min-w-0">
          <p className="m-0 truncate font-medium text-slate-900">
            {name || `Product #${record.productId}`}
          </p>
          <p className="m-0 text-xs text-slate-400">
            SKU: {record.productSku || "-"}
          </p>
        </div>
      ),
    },
    {
      title: "Ordered",
      dataIndex: "quantity",
      width: 80,
      align: "center",
    },
    {
      title: "Received",
      dataIndex: "receivedQuantity",
      width: 85,
      align: "center",
    },
    {
      title: "Remaining",
      dataIndex: "remainingQuantity",
      width: 90,
      align: "center",
      render: (rem: number) => (
        <Tag color={rem > 0 ? "orange" : "green"}>{rem}</Tag>
      ),
    },
    {
      title: "Unit Cost",
      dataIndex: "unitCost",
      width: 95,
      align: "right",
      render: (cost: number) => `$${Number(cost).toFixed(2)}`,
    },
    {
      title: "SubTotal",
      dataIndex: "subTotal",
      width: 100,
      align: "right",
      render: (sub: number) => (
        <span className="font-semibold text-slate-900">
          ${Number(sub).toFixed(2)}
        </span>
      ),
    },
  ];

  const movementColumns: TableColumnsType<StockMovementModel> = [
    {
      title: "Product",
      dataIndex: "productName",
      ellipsis: true,
      render: (name: string | null, record) => (
        <span className="font-medium text-slate-800">
          {name || `Product #${record.productId}`}
        </span>
      ),
    },
    {
      title: "Type",
      dataIndex: "movementType",
      width: 95,
      render: (type: string | null) => <Tag color="blue">{type || "-"}</Tag>,
    },
    {
      title: "In",
      dataIndex: "quantityIn",
      width: 65,
      align: "center",
      render: (qty: number) => (
        <span className="font-semibold text-emerald-600">+{qty}</span>
      ),
    },
    {
      title: "Before",
      dataIndex: "balanceBefore",
      width: 75,
      align: "center",
    },
    {
      title: "After",
      dataIndex: "balanceAfter",
      width: 75,
      align: "center",
      render: (after: number) => (
        <span className="font-semibold text-slate-900">{after}</span>
      ),
    },
    {
      title: "Date",
      dataIndex: "createAt",
      width: 145,
      render: (val: string) =>
        val ? new Date(val).toLocaleString() : "-",
    },
  ];

  return (
    <div className="space-y-4 pt-1">
      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <PurchaseStatusTag status={purchase.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                <Hash className="h-3 w-3" />
                Purchase #{purchase.purchaseId}
              </span>
            </div>

            <h3 className="mt-2 flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Receipt className="h-5 w-5 text-blue-600" />
              {purchase.invoiceNumber}
            </h3>
          </div>

          <div className="text-right">
            <p className="m-0 text-xs uppercase tracking-wider text-slate-400">
              Total Amount
            </p>
            <p className="m-0 text-xl font-bold text-blue-600">
              ${Number(purchase.totalAmount).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-600 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="m-0 font-semibold text-slate-800">
              Supplier: {purchase.supplierName}
            </p>
            <p className="m-0 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              {purchase.companyName || "-"}
            </p>
            <p className="m-0 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              {purchase.supplierPhone || "-"}
            </p>
            <p className="m-0 flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {purchase.supplierEmail || "-"}
            </p>
          </div>

          <div className="space-y-1 sm:text-right">
            <p className="m-0 flex items-center gap-1.5 sm:justify-end">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Purchase Date:{" "}
              {purchase.purchaseDate
                ? new Date(purchase.purchaseDate).toLocaleString()
                : "-"}
            </p>
            <p className="m-0 flex items-center gap-1.5 sm:justify-end">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Received Date:{" "}
              {purchase.receivedDate
                ? new Date(purchase.receivedDate).toLocaleString()
                : "Not fully received"}
            </p>
            <p className="m-0">
              Progress:{" "}
              <strong>
                {purchase.totalReceivedQuantity} /{" "}
                {purchase.totalOrderedQuantity}
              </strong>{" "}
              units received
            </p>
          </div>
        </div>
      </div>

      {purchase.note && (
        <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-600">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <FileText className="h-3.5 w-3.5" />
            <span>Note</span>
          </div>
          {purchase.note}
        </div>
      )}

      {/* Purchase Items */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Package className="h-4 w-4 text-blue-500" />
            <span>Purchase Items</span>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {purchase.purchaseDetails.length} item(s)
          </span>
        </div>

        <Table<PurchaseDetailModel>
          rowKey="purchaseDetailId"
          columns={itemColumns}
          dataSource={purchase.purchaseDetails}
          pagination={false}
          size="small"
        />
      </div>

      {/* Purchase Stock Movements */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
            <span>Stock Movement History (This Purchase)</span>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {movements.length} log(s)
          </span>
        </div>

        <Table<StockMovementModel>
          rowKey="id"
          columns={movementColumns}
          dataSource={movements}
          pagination={false}
          size="small"
          locale={{ emptyText: "No stock received yet for this purchase." }}
        />
      </div>
    </div>
  );
};

export default PurchaseListDetail;
