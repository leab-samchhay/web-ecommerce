import { Pagination } from "antd";
import { PackageSearch, RotateCcw } from "lucide-react";
import type { ProductModel } from "../../model/ProductModel";
import ProductCard from "./ProductCard";

interface ProductsGridSectionProps {
  loading: boolean;
  filterKey: string;
  paginatedProducts: ProductModel[];
  totalFilteredCount: number;
  currentPage: number;
  pageSize: number;
  togglingProductIds: number[];
  isFavorite: (productId: number) => boolean;
  onToggleFavorite: (productId: number) => void;
  onAddToCart: (product: ProductModel) => void;
  onQuickView: (product: ProductModel) => void;
  onResetFilters: () => void;
  onPageChange: (page: number, size: number) => void;
}

const ProductsGridSection = ({
  loading,
  filterKey,
  paginatedProducts,
  totalFilteredCount,
  currentPage,
  pageSize,
  togglingProductIds,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onQuickView,
  onResetFilters,
  onPageChange,
}: ProductsGridSectionProps) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="h-80 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (paginatedProducts.length === 0) {
    return (
      <div
        key={`empty-${filterKey}`}
        className="animate-filter-card flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center"
      >
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <PackageSearch size={28} />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">
          No matching products found
        </h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Try choosing a different category, color, clearing your search query, or
          turning off the In Stock filter.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <RotateCcw size={15} />
          <span>Reset Filters</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div
        key={filterKey}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {paginatedProducts.map((product, idx) => (
          <div
            key={product.id}
            className="animate-filter-card"
            style={{ animationDelay: `${Math.min(idx, 11) * 30}ms` }}
          >
            <ProductCard
              product={product}
              isFavorite={isFavorite(product.id)}
              isTogglingFavorite={togglingProductIds.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
            />
          </div>
        ))}
      </div>

      {totalFilteredCount > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row">
          <span className="text-xs text-slate-500">
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, totalFilteredCount)} of{" "}
            {totalFilteredCount} products
          </span>
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={totalFilteredCount}
            pageSizeOptions={[8, 12, 24, 48]}
            showSizeChanger
            onChange={onPageChange}
          />
        </div>
      )}
    </>
  );
};

export default ProductsGridSection;
