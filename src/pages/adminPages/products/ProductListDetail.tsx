import React, { useEffect, useState } from "react";
import { Empty, Image, Spin, message } from "antd";
import {
  Calendar,
  FileText,
  Hash,
  Layers,
  Package,
  Palette,
  SlidersHorizontal,
} from "lucide-react";
import type { ProductModel } from "../../../model/ProductModel";
import { ProductService } from "../../../services/ProductService";
import {
  extractApiErrorMessage,
  resolveProductImageUrl,
} from "../../../services/ProductImageService";

interface ProductListDetailProps {
  open: boolean;
  productId: number | null;
}

const ProductListDetail: React.FC<ProductListDetailProps> = ({ open, productId }) => {
  const [product, setProduct] = useState<ProductModel | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !productId) {
      return;
    }

    let cancelled = false;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await ProductService.getProductById(productId);
        if (cancelled) return;
        if (res.success) {
          setProduct(res.data);
        } else {
          message.error(res.message || "Failed to load product detail");
        }
      } catch (err) {
        if (!cancelled) {
          message.error(extractApiErrorMessage(err, "Failed to load product detail"));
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
  }, [open, productId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16">
        <Spin size="large" />
        <span className="text-sm text-slate-400">Loading product details...</span>
      </div>
    );
  }

  if (!open || !productId || !product) {
    return (
      <div className="py-10">
        <Empty description="No product data found" />
      </div>
    );
  }

  const imageUrl = product.imageResponse?.imageUrl
    ? resolveProductImageUrl(product.imageResponse.imageUrl)
    : "";
  const specs = product.specifications ?? [];
  const colors = product.productColors ?? [];
  const categoryLabel =
    product.categoryResponse?.name ??
    (product.categoryId ? `Category #${product.categoryId}` : "Uncategorized");

  return (
    <div className="space-y-5 pt-1">
      {/* Top Hero Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-5 shadow-xs">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {/* Product Thumbnail */}
          <div className="shrink-0">
            {imageUrl ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xs">
                <Image
                  src={imageUrl}
                  alt={product.name}
                  width={136}
                  height={136}
                  className="rounded-lg object-contain"
                />
              </div>
            ) : (
              <div className="flex h-[150px] w-[150px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                <Package className="h-8 w-8 stroke-[1.5]" />
                <span className="text-xs font-medium">No Image</span>
              </div>
            )}
          </div>

          {/* Product Summary & KPIs */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  product.isActive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    product.isActive ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {product.isActive ? "Active" : "Inactive"}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-blue-600/15">
                <Layers className="h-3 w-3" />
                {categoryLabel}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                <Hash className="h-3 w-3" />
                ID {product.id}
              </span>
            </div>

            <h3 className="mt-2.5 truncate text-xl font-semibold tracking-tight text-slate-900">
              {product.name}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>
                SKU:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">
                  {product.sku || "-"}
                </code>
              </span>
              <span>
                Barcode:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">
                  {product.barcode || "-"}
                </code>
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {product.createdAt
                  ? new Date(product.createdAt).toLocaleString()
                  : "-"}
              </span>
            </div>

            {/* Quick Stat Cards */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="m-0 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Cost Price
                </p>
                <p className="m-0 mt-0.5 text-base font-bold text-slate-700">
                  ${Number(product.costPrice).toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="m-0 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Sele Price
                </p>
                <p className="m-0 mt-0.5 text-base font-bold text-blue-600">
                  ${Number(product.sellingPrice).toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="m-0 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Stock
                </p>
                <p
                  className={`m-0 mt-0.5 text-base font-bold ${
                    product.stock > 0 ? "text-slate-800" : "text-rose-600"
                  }`}
                >
                  {product.stock}
                  <span className="ml-1 text-xs font-normal text-slate-400">
                    units
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <FileText className="h-4 w-4 text-slate-400" />
          <span>Description</span>
        </div>
        <p className="m-0 text-sm leading-relaxed text-slate-600">
          {product.description?.trim()
            ? product.description
            : "No description provided for this product."}
        </p>
      </div>

      {/* Colors Section */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Palette className="h-4 w-4 text-blue-500" />
            <span>Available Colors</span>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {colors.length} {colors.length === 1 ? "color" : "colors"}
          </span>
        </div>

        {colors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-6 text-center text-sm text-slate-400">
            No colors assigned yet
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {colors.map((pc) => (
              <div
                key={pc.id}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs transition-colors hover:border-blue-200 hover:bg-blue-50/30"
              >
                <span
                  className="h-4 w-4 rounded-full border border-slate-300 shadow-2xs"
                  style={{ backgroundColor: pc.color?.hexCode || "#E2E8F0" }}
                />
                <span className="font-semibold text-slate-800">
                  {pc.color?.name ?? `Color #${pc.colorId}`}
                </span>
                {pc.color?.hexCode && (
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-500 border border-slate-200">
                    {pc.color.hexCode}
                  </code>
                )}
                <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">
                  Qty: {pc.qty ?? 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Specifications Section */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <SlidersHorizontal className="h-4 w-4 text-blue-500" />
            <span>Product Specifications</span>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {specs.length} {specs.length === 1 ? "spec" : "specs"}
          </span>
        </div>

        {specs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-6 text-center text-sm text-slate-400">
            No specifications added yet
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {specs.map((spec, index) => (
              <div
                key={spec.id ?? index}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 transition-colors hover:border-blue-200 hover:bg-blue-50/30"
              >
                <span className="text-xs font-medium text-slate-500">
                  {spec.specName}
                </span>
                <span className="text-right text-sm font-semibold text-slate-800">
                  {spec.specValue}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductListDetail;
