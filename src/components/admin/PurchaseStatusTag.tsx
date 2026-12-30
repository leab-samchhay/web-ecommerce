import React from "react";
import { Tag } from "antd";
import type { PurchaseStatus } from "../../model/PurchaseModel";

const STATUS_CONFIG: Record<
  PurchaseStatus,
  { color: string; label: string }
> = {
  Pending: { color: "gold", label: "Pending" },
  Partial: { color: "blue", label: "Partial" },
  Received: { color: "green", label: "Received" },
  Cancelled: { color: "red", label: "Cancelled" },
};

interface PurchaseStatusTagProps {
  status: PurchaseStatus;
}

const PurchaseStatusTag: React.FC<PurchaseStatusTagProps> = ({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? { color: "default", label: status };
  return <Tag color={cfg.color}>{cfg.label}</Tag>;
};

export default PurchaseStatusTag;
