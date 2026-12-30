import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Empty,
  Input,
  InputNumber,
  Popconfirm,
  Spin,
  Table,
  Tag,
  message,
} from "antd";
import type { TableColumnsType } from "antd";
import { PackageCheck } from "lucide-react";
import PurchaseStatusTag from "../../../components/admin/PurchaseStatusTag";
import type {
  PurchaseDetailModel,
  PurchaseModel,
} from "../../../model/PurchaseModel";
import { PurchaseService } from "../../../services/PurchaseService";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface PurchaseReceiveModalProps {
  open: boolean;
  purchaseId: number | null;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

const PurchaseReceiveModal: React.FC<PurchaseReceiveModalProps> = ({
  open,
  purchaseId,
  onClose,
  onSuccess,
}) => {
  const [purchase, setPurchase] = useState<PurchaseModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receiveQuantities, setReceiveQuantities] = useState<
    Record<number, number>
  >({});
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open || !purchaseId) return;

    let cancelled = false;
    const loadPurchase = async () => {
      try {
        setLoading(true);
        const res = await PurchaseService.getPurchaseById(purchaseId);
        if (cancelled) return;

        if (res.data?.success !== false && res.data?.data) {
          const data = res.data.data;
          setPurchase(data);
          setNote(data.note ?? "");
          const initial: Record<number, number> = {};
          for (const d of data.purchaseDetails ?? []) {
            initial[d.purchaseDetailId] = d.remainingQuantity;
          }
          setReceiveQuantities(initial);
        } else {
          message.error(res.data?.message || "Failed to load purchase");
        }
      } catch (err) {
        if (!cancelled) {
          message.error(extractApiErrorMessage(err, "Failed to load purchase"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadPurchase();
    return () => {
      cancelled = true;
    };
  }, [open, purchaseId]);

  const itemsToReceive = useMemo(() => {
    if (!purchase) return [];
    return purchase.purchaseDetails
      .map((d) => ({
        purchaseDetailId: d.purchaseDetailId,
        receiveQuantity: Math.floor(receiveQuantities[d.purchaseDetailId] ?? 0),
      }))
      .filter((item) => item.receiveQuantity > 0);
  }, [purchase, receiveQuantities]);

  const totalToReceive = useMemo(
    () => itemsToReceive.reduce((sum, item) => sum + item.receiveQuantity, 0),
    [itemsToReceive]
  );

  const handleReceiveAllRemaining = () => {
    if (!purchase) return;
    const updated: Record<number, number> = {};
    for (const d of purchase.purchaseDetails) {
      updated[d.purchaseDetailId] = d.remainingQuantity;
    }
    setReceiveQuantities(updated);
  };

  const handleClearAll = () => {
    if (!purchase) return;
    const updated: Record<number, number> = {};
    for (const d of purchase.purchaseDetails) {
      updated[d.purchaseDetailId] = 0;
    }
    setReceiveQuantities(updated);
  };

  const handleSubmit = async () => {
    if (!purchase || submitting) return;

    if (itemsToReceive.length === 0) {
      message.error(
        "Enter a receive quantity greater than 0 for at least one item."
      );
      return;
    }

    try {
      setSubmitting(true);
      const res = await PurchaseService.receivePurchase(purchase.purchaseId, {
        note: note.trim() || null,
        items: itemsToReceive,
      });

      if (res.data?.success !== false) {
        message.success(
          res.data?.message || "Stock updated and purchase received"
        );
        await onSuccess();
        onClose();
      } else {
        message.error(res.data?.message || "Failed to receive purchase");
      }
    } catch (err) {
      message.error(extractApiErrorMessage(err, "Failed to receive purchase"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-14">
        <Spin size="large" />
        <span className="text-sm text-slate-400">
          Loading purchase items...
        </span>
      </div>
    );
  }

  if (!purchase) {
    return (
      <div className="py-10">
        <Empty description="Purchase not found" />
      </div>
    );
  }

  const isLockedStatus =
    purchase.status === "Cancelled" || purchase.status === "Received";

  const columns: TableColumnsType<PurchaseDetailModel> = [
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
            Current Stock: {record.currentStock}
          </p>
        </div>
      ),
    },
    {
      title: "Ordered",
      dataIndex: "quantity",
      width: 78,
      align: "center",
    },
    {
      title: "Prev. Recv",
      dataIndex: "receivedQuantity",
      width: 88,
      align: "center",
    },
    {
      title: "Remaining",
      dataIndex: "remainingQuantity",
      width: 92,
      align: "center",
      render: (rem: number, record) => {
        const currentInput = receiveQuantities[record.purchaseDetailId] ?? 0;
        const afterRemaining = Math.max(0, rem - currentInput);
        return (
          <div className="flex flex-col items-center">
            <Tag color={afterRemaining > 0 ? "orange" : "green"} className="m-0">
              {afterRemaining}
            </Tag>
            {currentInput > 0 && (
              <span className="mt-0.5 text-[10px] text-slate-400">
                was {rem}
              </span>
            )}
          </div>
        );
      },
    },
    {
      title: "Receive Now",
      key: "receiveNow",
      width: 125,
      render: (_, record) => (
        <InputNumber
          min={0}
          max={record.remainingQuantity}
          precision={0}
          disabled={isLockedStatus || record.remainingQuantity <= 0}
          value={receiveQuantities[record.purchaseDetailId] ?? 0}
          onChange={(val) =>
            setReceiveQuantities((prev) => ({
              ...prev,
              [record.purchaseDetailId]:
                val && val > 0
                  ? Math.min(Math.floor(val), record.remainingQuantity)
                  : 0,
            }))
          }
          className="w-full"
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <div>
          <span className="font-semibold text-slate-900">
            {purchase.invoiceNumber}
          </span>
          <span className="mx-2 text-slate-300">|</span>
          <span className="text-slate-600">{purchase.supplierName}</span>
        </div>
        <PurchaseStatusTag status={purchase.status} />
      </div>

      {isLockedStatus && (
        <Alert
          type="warning"
          showIcon
          message={`This purchase is ${purchase.status} and cannot receive more items.`}
        />
      )}

      {!isLockedStatus && (
        <div className="flex justify-end gap-2">
          <Button size="small" onClick={handleClearAll}>
            Clear Quantities
          </Button>
          <Button size="small" type="dashed" onClick={handleReceiveAllRemaining}>
            Receive All Remaining
          </Button>
        </div>
      )}

      <Table<PurchaseDetailModel>
        rowKey="purchaseDetailId"
        columns={columns}
        dataSource={purchase.purchaseDetails}
        pagination={false}
        size="small"
      />

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">
          Receiving Note (Optional)
        </label>
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          disabled={isLockedStatus}
          maxLength={500}
          placeholder="Optional note for this delivery"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <span className="text-sm text-slate-600">
          Units to add to stock:{" "}
          <strong className="text-blue-600">{totalToReceive}</strong>
        </span>

        <div className="flex gap-2">
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Popconfirm
            title="Confirm Receive Purchase"
            description={`Add ${totalToReceive} unit(s) across ${itemsToReceive.length} product(s) into stock?`}
            okText="Yes, Receive"
            cancelText="No"
            disabled={isLockedStatus || totalToReceive <= 0 || submitting}
            onConfirm={handleSubmit}
          >
            <Button
              type="primary"
              icon={<PackageCheck size={16} />}
              loading={submitting}
              disabled={isLockedStatus || totalToReceive <= 0}
            >
              Confirm Receiving
            </Button>
          </Popconfirm>
        </div>
      </div>
    </div>
  );
};

export default PurchaseReceiveModal;
