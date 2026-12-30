import React, { useEffect, useState } from "react";
import { Empty, Spin, message } from "antd";
import {
  Building2,
  Calendar,
  Hash,
  Mail,
  MapPin,
  Phone,
  Truck,
  User,
} from "lucide-react";
import type { SupplierModel } from "../../../model/SupplierModel";
import { SupplierService } from "../../../services/SupplierService";
import { extractApiErrorMessage } from "../../../utils/apiError";

interface SupplierListDetailProps {
  open: boolean;
  supplierId: number | null;
}

const SupplierListDetail: React.FC<SupplierListDetailProps> = ({
  open,
  supplierId,
}) => {
  const [supplier, setSupplier] = useState<SupplierModel | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !supplierId) {
      return;
    }

    let cancelled = false;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await SupplierService.getSupplierById(supplierId);
        if (cancelled) return;
        if (res.data?.success !== false && res.data?.data) {
          setSupplier(res.data.data);
        } else {
          message.error(res.data?.message || "Failed to load supplier detail");
        }
      } catch (err) {
        if (!cancelled) {
          message.error(
            extractApiErrorMessage(err, "Failed to load supplier detail")
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchDetail();
    return () => {
      cancelled = true;
    };
  }, [open, supplierId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <Spin size="large" />
        <span className="text-sm text-slate-400">
          Loading supplier details...
        </span>
      </div>
    );
  }

  if (!open || !supplierId || !supplier) {
    return (
      <div className="py-10">
        <Empty description="No supplier data found" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-1">
      {/* Top Summary Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 ring-1 ring-blue-600/20">
            <Truck className="h-7 w-7" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  supplier.isActive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    supplier.isActive ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {supplier.isActive ? "Active" : "Inactive"}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                <Hash className="h-3 w-3" />
                ID {supplier.id}
              </span>
            </div>

            <h3 className="mt-2 truncate text-xl font-semibold tracking-tight text-slate-900">
              {supplier.supplierName}
            </h3>

            <p className="m-0 mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
              <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{supplier.companyName}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Contact Details */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            <User className="h-3.5 w-3.5" />
            <span>Contact Person</span>
          </div>
          <p className="m-0 mt-1 text-sm font-semibold text-slate-800">
            {supplier.contactPerson?.trim() || "-"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            <Phone className="h-3.5 w-3.5" />
            <span>Phone</span>
          </div>
          <p className="m-0 mt-1 text-sm font-semibold text-slate-800">
            {supplier.phone || "-"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:col-span-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            <Mail className="h-3.5 w-3.5" />
            <span>Email</span>
          </div>
          <p className="m-0 mt-1 break-all text-sm font-semibold text-slate-800">
            {supplier.email || "-"}
          </p>
        </div>
      </div>

      {/* Address */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <MapPin className="h-4 w-4 text-slate-400" />
          <span>Address</span>
        </div>
        <p className="m-0 text-sm leading-relaxed text-slate-600">
          {supplier.address?.trim() || "No address provided for this supplier."}
        </p>
      </div>

      {/* Timestamps */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>Created At</span>
          </div>
          <p className="m-0 mt-1 text-xs font-medium text-slate-700">
            {supplier.createAt
              ? new Date(supplier.createAt).toLocaleString()
              : "-"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>Updated At</span>
          </div>
          <p className="m-0 mt-1 text-xs font-medium text-slate-700">
            {supplier.updateAt
              ? new Date(supplier.updateAt).toLocaleString()
              : "-"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SupplierListDetail;
