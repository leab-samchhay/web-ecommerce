import React from "react";
import { Eye, Heart, Package, ShoppingCart } from "lucide-react";
import type { ProductModel } from "../../model/ProductModel";
import { resolveProductImageUrl } from "../../utils/apiError";

interface ProductCardProps {
  product: ProductModel;
  isFavorite: boolean;
  isTogglingFavorite?: boolean;
  onToggleFavorite: (productId: number) => void;
  onAddToCart: (product: ProductModel) => void;
  onQuickView?: (product: ProductModel) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  isTogglingFavorite = false,
  onToggleFavorite,
  onAddToCart,
  onQuickView,
}) => {
  const imageSrc = resolveProductImageUrl(product.imageResponse?.imageUrl);
  const inStock = product.stock > 0;
  const colors = product.productColors ?? [];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5">
      {/* Image Area */}
      <div className="relative aspect-square overflow-hidden bg-slate-50/70 p-4">
        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          className="flex h-full w-full cursor-pointer items-center justify-center focus:outline-none"
          aria-label={`View details for ${product.name}`}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-slate-300">
              <Package className="h-10 w-10 stroke-[1.5]" />
              <span className="text-xs font-medium text-slate-400">No Image</span>
            </div>
          )}
        </button>

        {/* Top-left Category / Stock badge */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.categoryResponse?.name && (
            <span className="inline-flex w-fit items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 shadow-xs backdrop-blur-sm">
              {product.categoryResponse.name}
            </span>
          )}
          {!inStock && (
            <span className="inline-flex w-fit items-center rounded-full bg-rose-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              Out of Stock
            </span>
          )}
          {inStock && product.stock <= 5 && (
            <span className="inline-flex w-fit items-center rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Top-right Action Buttons */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            disabled={isTogglingFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            onClick={() => onToggleFavorite(product.id)}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all duration-200 active:scale-90 disabled:opacity-50 ${
              isFavorite
                ? "border-rose-200 bg-rose-50 text-rose-500"
                : "border-slate-200/80 bg-white/90 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
            }`}
          >
            <Heart
              size={17}
              className={isFavorite ? "fill-rose-500 text-rose-500" : ""}
            />
          </button>

          {onQuickView && (
            <button
              type="button"
              aria-label={`Quick view ${product.name}`}
              onClick={() => onQuickView(product)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-600 opacity-100 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 active:scale-90 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Eye size={17} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {product.sku || "SKU"}
          </span>
          {colors.length > 0 && (
            <div className="flex items-center gap-1" title={`${colors.length} color options`}>
              {colors.slice(0, 4).map((pc) => (
                <span
                  key={pc.id}
                  className="h-3 w-3 rounded-full border border-slate-300 shadow-2xs"
                  style={{ backgroundColor: pc.color?.hexCode || "#CBD5E1" }}
                />
              ))}
              {colors.length > 4 && (
                <span className="text-[10px] font-medium text-slate-400">
                  +{colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          className="line-clamp-2 cursor-pointer text-left text-sm font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-600 sm:text-base"
        >
          {product.name}
        </button>

        {product.description && (
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <span className="text-lg font-bold tracking-tight text-slate-900">
              ${Number(product.sellingPrice).toFixed(2)}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                inStock
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {inStock ? `In Stock (${product.stock})` : "Out of Stock"}
            </span>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => onAddToCart(product)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-200 hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          >
            <ShoppingCart size={16} />
            <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
