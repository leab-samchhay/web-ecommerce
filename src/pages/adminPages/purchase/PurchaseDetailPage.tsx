import React, { useState } from "react";
import { Button, Modal } from "antd";
import { ArrowLeft, PackageCheck, Receipt } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import PurchaseListDetail from "./PurchaseListDetail";
import PurchaseReceiveModal from "./PurchaseReceiveModal";

const PurchaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const purchaseId = id ? Number(id) : null;

  const [isReceiveOpen, setIsReceiveOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [canReceive, setCanReceive] = useState(false);

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-600/15">
            <Receipt size={20} />
          </div>
          <div>
            <h3 className="m-0 text-lg font-bold tracking-tight text-slate-900">
              Purchase Details
            </h3>
            <p className="m-0 mt-0.5 text-sm text-slate-500">
              Inspect supplier details, ordered quantities, receiving progress, and stock movements
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            icon={<ArrowLeft size={16} />}
            onClick={() => navigate("/dashboard/purchase")}
            className="!inline-flex !h-[40px] !items-center !rounded-[10px]"
          >
            Back to Purchases
          </Button>
          {canReceive && (
            <Button
              type="primary"
              icon={<PackageCheck size={16} />}
              onClick={() => setIsReceiveOpen(true)}
              className="!inline-flex !h-[40px] !items-center !rounded-[10px] !border-0 !bg-blue-600 hover:!bg-blue-700"
            >
              Receive Purchase
            </Button>
          )}
        </div>
      </div>

      <div className="p-5">
        <PurchaseListDetail
          key={refreshKey}
          open={true}
          purchaseId={purchaseId}
          onStatusLoaded={(status) =>
            setCanReceive(status === "Pending" || status === "Partial")
          }
        />
      </div>

      <Modal
        title="Receive Purchase"
        open={isReceiveOpen}
        onCancel={() => setIsReceiveOpen(false)}
        footer={null}
        width={740}
        style={{ top: 20 }}
        destroyOnHidden
      >
        <PurchaseReceiveModal
          open={isReceiveOpen}
          purchaseId={purchaseId}
          onClose={() => setIsReceiveOpen(false)}
          onSuccess={() => {
            setRefreshKey((prev) => prev + 1);
          }}
        />
      </Modal>
    </div>
  );
};

export default PurchaseDetailPage;
