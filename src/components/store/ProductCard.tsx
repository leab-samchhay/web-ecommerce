import React from "react";
import { Eye, Heart, Package, ShoppingCart, Star } from "lucide-react";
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
  // Stars only show if the product has a rating
  const rating = (product as ProductModel & { rating?: number }).rating;

  // Shown on hover or keyboard focus; always visible on mobile
  const reveal =
    "sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100";
  const iconButton =
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition-all duration-200 active:scale-90 disabled:opacity-50";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white transition-shadow duration-300 hover:shadow-lg hover:shadow-slate-900/10">
      {/* Image Area */}
      <div className="relative aspect-square overflow-hidden bg-slate-50">
        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          className="flex h-full w-full cursor-pointer items-center justify-center p-5"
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
            <div className="flex flex-col items-center gap-2 text-slate-300">
              <Package className="h-10 w-10 stroke-[1.5]" />
              <span className="text-xs font-medium text-slate-400">No Image</span>
            </div>
          )}
        </button>

        {/* Stock badge */}
        <div className="pointer-events-none absolute left-3 top-3">
          {!inStock ? (
            <span className="rounded-full bg-rose-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Only {product.stock} left
            </span>
          ) : null}
        </div>

        {/* Heart + Eye */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            disabled={isTogglingFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(product.id)}
            className={`${iconButton} hover:text-rose-500 ${isFavorite ? "" : reveal}`}
          >
            <Heart size={18} className={isFavorite ? "fill-rose-500 text-rose-500" : ""} />
          </button>

          {onQuickView && (
            <button
              type="button"
              aria-label={`Quick view ${product.name}`}
              onClick={() => onQuickView(product)}
              className={`${iconButton} ${reveal} hover:text-sky-600`}
            >
              <Eye size={18} />
            </button>
          )}
        </div>

        {/* Add to Cart bar (slides up) */}
        <button
          type="button"
          disabled={!inStock}
          onClick={() => onAddToCart(product)}
          className="absolute inset-x-0 bottom-0 flex h-11 cursor-pointer items-center justify-between bg-sky-500 px-3 text-sm font-medium text-white transition-all duration-300 hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-slate-300 motion-reduce:transition-none sm:translate-y-full sm:group-hover:translate-y-0 sm:group-focus-within:translate-y-0"
        >
          <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
          <ShoppingCart size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          className="line-clamp-2 cursor-pointer text-left text-sm font-medium leading-snug text-slate-800 hover:text-sky-600"
        >
          {product.name}
        </button>

        {product.categoryResponse?.name && (
          <span className="text-xs text-slate-500">
            {product.categoryResponse.name}
          </span>
        )}

        <span className="mt-auto text-base font-bold text-slate-900">
          $
          {Number(product.sellingPrice).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>

        {/* Rating stars */}
        {rating != null && (
          <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={14}
                className={
                  n <= Math.round(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-200 text-slate-200"
                }
              />
            ))}
            <span className="ml-1 text-xs text-slate-500">({rating})</span>
          </div>
        )}
      </div>
    </article>
  );
};

export default ProductCard;