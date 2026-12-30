import React, { useState } from "react";
import { Modal } from "antd";
import {
  Check,
  Heart,
  Layers,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";
import type { ProductModel } from "../../model/ProductModel";
import type { ProductColorModel } from "../../model/ProductColorModel";
import { resolveProductImageUrl } from "../../utils/apiError";

interface ProductDetailModalProps {
  open: boolean;
  product: ProductModel | null;
  isFavorite: boolean;
  isTogglingFavorite?: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: number) => void;
  onAddToCart: (
    product: ProductModel,
    options?: { quantity?: number; color?: ProductColorModel | null }
  ) => void;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  open,
  product,
  isFavorite,
  isTogglingFavorite = false,
  onClose,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const imageSrc = resolveProductImageUrl(product.imageResponse?.imageUrl);
  const colors = product.productColors ?? [];
  const specs = product.specifications ?? [];
  const activeColor =
    colors.find((c) => c.colorId === selectedColorId) ?? colors[0] ?? null;
  const maxStock = Math.max(1, product.stock);
  const inStock = product.stock > 0;

  const handleAdd = () => {
    onAddToCart(product, {
      quantity,
      color: activeColor,
    });
    setQuantity(1);
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={() => {
        setQuantity(1);
        setSelectedColorId(null);
        onClose();
      }}
      footer={null}
      width={820}
      centered
      destroyOnHidden
      title={null}
    >
      <div className="grid gap-6 pt-4 md:grid-cols-2 md:pt-2">
        {/* Left Image */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 p-6">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-300">
              <Package className="h-14 w-14 stroke-[1.4]" />
              <span className="text-sm text-slate-400">No Image Available</span>
            </div>
          )}

          {product.categoryResponse?.name && (
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs">
              <Layers size={13} className="text-blue-600" />
              {product.categoryResponse.name}
            </span>
          )}
        </div>

        {/* Right Info */}
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-3 md:pr-11">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                <span>SKU: {product.sku || "-"}</span>
                {product.barcode && <span>Barcode: {product.barcode}</span>}
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                {product.name}
              </h2>
            </div>

            <button
              type="button"
              disabled={isTogglingFavorite}
              onClick={() => onToggleFavorite(product.id)}
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all ${
                isFavorite
                  ? "border-rose-200 bg-rose-50 text-rose-500"
                  : "border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:text-rose-500"
              }`}
            >
              <Heart size={18} className={isFavorite ? "fill-rose-500" : ""} />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-2xl font-extrabold text-blue-600">
              ${Number(product.sellingPrice).toFixed(2)}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                inStock
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {inStock ? `${product.stock} units in stock` : "Out of stock"}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {product.description?.trim() ||
              "Designed with quality materials and reliable performance for everyday use."}
          </p>

          {/* Colors */}
          {colors.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Color:{" "}
                <span className="text-slate-900">
                  {activeColor?.color?.name ?? "Default"}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {colors.map((pc) => {
                  const isSelected = activeColor?.colorId === pc.colorId;
                  return (
                    <button
                      key={pc.id}
                      type="button"
                      onClick={() => setSelectedColorId(pc.colorId)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/70 text-blue-700 ring-2 ring-blue-500/20"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span
                        className="flex h-4 w-4 items-center justify-center rounded-full border border-slate-300"
                        style={{
                          backgroundColor: pc.color?.hexCode || "#CBD5E1",
                        }}
                      >
                        {isSelected && (
                          <Check size={10} className="text-white drop-shadow" />
                        )}
                      </span>
                      <span>{pc.color?.name ?? `Color #${pc.colorId}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Specs */}
          {specs.length > 0 && (
            <div className="mt-5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal size={13} />
                <span>Specifications</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {specs.slice(0, 6).map((spec, idx) => (
                  <div
                    key={spec.id ?? idx}
                    className="rounded-xl border border-slate-200/70 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span className="block text-[11px] text-slate-400">
                      {spec.specName}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {spec.specValue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & CTA */}
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                disabled={!inStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={15} />
              </button>
              <span className="min-w-10 text-center text-sm font-semibold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                disabled={!inStock || quantity >= maxStock}
                onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                aria-label="Increase quantity"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAdd}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              <ShoppingCart size={17} />
              <span>
                {inStock
                  ? `Add to Cart • $${(Number(product.sellingPrice) * quantity).toFixed(2)}`
                  : "Out of Stock"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ProductDetailModal;
