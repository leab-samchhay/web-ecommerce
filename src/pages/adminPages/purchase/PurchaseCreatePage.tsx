import React from "react";
import { Button } from "antd";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PurchaseForm from "./PurchaseForm";

const PurchaseCreatePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col bg-slate-50/40">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-600/15">
            <ClipboardList size={20} />
          </div>
          <div>
            <h3 className="m-0 text-lg font-bold tracking-tight text-slate-900">
              Create Purchase Order
            </h3>
            <p className="m-0 mt-0.5 text-sm text-slate-500">
              Select a supplier, add products, review totals, and save as pending
            </p>
          </div>
        </div>

        <Button
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate("/dashboard/purchase")}
          className="!inline-flex !h-[40px] !items-center !rounded-[10px]"
        >
          Back to Purchases
        </Button>
      </div>

      <div className="p-5">
        <PurchaseForm
          onClose={() => navigate("/dashboard/purchase")}
          onSuccess={() => {
            navigate("/dashboard/purchase");
          }}
        />
      </div>
    </div>
  );
};

export default PurchaseCreatePage;
