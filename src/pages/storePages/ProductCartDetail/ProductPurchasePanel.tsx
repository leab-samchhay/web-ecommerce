import { Check, Heart, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import type { ProductColorModel } from "../../../model/ProductColorModel";
import type { ProductModel } from "../../../model/ProductModel";

interface ProductPurchasePanelProps {
  product: ProductModel;
  colors: ProductColorModel[];
  activeColor: ProductColorModel | null;
  quantity: number;
  isFavorite: boolean;
  isTogglingFavorite: boolean;
  onSelectColor: (colorId: number) => void;
  onChangeQuantity: (nextQuantity: number) => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onToggleFavorite: () => void;
}

const ProductPurchasePanel = ({
  product,
  colors,
  activeColor,
  quantity,
  isFavorite,
  isTogglingFavorite,
  onSelectColor,
  onChangeQuantity,
  onAddToCart,
  onBuyNow,
  onToggleFavorite,
}: ProductPurchasePanelProps) => {
  const inStock = product.stock > 0;
  const maxStock = Math.max(1, product.stock);
  const unitPrice = Number(product.sellingPrice ?? 0);

  return (
    <div className="flex flex-col lg:col-span-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {product.name}
      </h1>

      {/* Rating & Stock Row */}
      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm">
        <div className="flex items-center gap-1 text-amber-400">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={15}
              className={
                star <= 4
                  ? "fill-amber-400 text-amber-400"
                  : "fill-amber-200 text-amber-300"
              }
            />
          ))}
          <span className="ml-1 font-semibold text-amber-600">4.5</span>
        </div>
        <span className="text-slate-300">•</span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            inStock
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {inStock ? `${product.stock} in stock` : "Out of stock"}
        </span>
      </div>

      {/* Key Info Table */}
      <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-2 border-b border-slate-100 pb-5 text-sm">
        <dt className="text-slate-400">Category:</dt>
        <dd className="font-medium text-slate-800">
          {product.categoryResponse?.name || "General"}
        </dd>

        <dt className="text-slate-400">SKU:</dt>
        <dd className="font-medium text-slate-800">{product.sku || "-"}</dd>

        {product.barcode && (
          <>
            <dt className="text-slate-400">Barcode:</dt>
            <dd className="font-medium text-slate-800">{product.barcode}</dd>
          </>
        )}

        <dt className="text-slate-400">Delivery:</dt>
        <dd className="font-medium text-slate-800">Fast nationwide delivery</dd>
      </dl>

      {/* Color Selection (only when color.length > 0) */}
      {colors.length > 0 && (
        <div className="mt-5">
          <p className="mb-2.5 text-sm font-medium text-slate-700">
            Color:{" "}
            <span className="font-semibold text-slate-900">
              {activeColor?.color?.name ?? "Default"}
            </span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            {colors.map((pc) => {
              const isSelected = activeColor?.colorId === pc.colorId;
              return (
                <button
                  key={pc.id}
                  type="button"
                  onClick={() => onSelectColor(pc.colorId)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-all ${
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

      {/* Quantity */}
      <div className="mt-5">
        <p className="mb-2 text-sm font-medium text-slate-700">Quantity</p>
        <div className="inline-flex items-center rounded-lg border border-blue-200 bg-white">
          <button
            type="button"
            disabled={!inStock || quantity <= 1}
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            aria-label="Decrease quantity"
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={15} />
          </button>
          <span className="min-w-12 text-center text-sm font-semibold text-slate-900">
            {quantity}
          </span>
          <button
            type="button"
            disabled={!inStock || quantity >= maxStock}
            onClick={() => onChangeQuantity(Math.min(maxStock, quantity + 1))}
            aria-label="Increase quantity"
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      {/* Price */}
      <div className="mt-5">
        <p className="text-sm text-slate-500">Price</p>
        <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900">
          $
          {unitPrice.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!inStock}
          onClick={onAddToCart}
          className="flex min-w-[160px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          <ShoppingBag size={17} />
          <span>{inStock ? "Add to cart" : "Out of Stock"}</span>
        </button>

        <button
          type="button"
          disabled={!inStock}
          onClick={onBuyNow}
          className="flex min-w-[140px] flex-1 cursor-pointer items-center justify-center rounded-xl bg-blue-50 px-6 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          Buy now
        </button>

        <button
          type="button"
          disabled={isTogglingFavorite}
          onClick={onToggleFavorite}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition ${
            isFavorite
              ? "border-rose-200 bg-rose-50 text-rose-500"
              : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:text-rose-500"
          }`}
        >
          <Heart size={18} className={isFavorite ? "fill-rose-500" : ""} />
        </button>
      </div>
    </div>
  );
};

export default ProductPurchasePanel;
