import { Input, Select } from "antd";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { CategoryModel } from "../../model/CategoryModel";
import { resolveProductImageUrl } from "../../utils/apiError";

export type SortOption = "newest" | "oldest" | "price-asc" | "price-desc" | "name-asc";

interface ProductsFilterBarProps {
  activeCategory: CategoryModel | null;
  totalMatchingCount: number;
  loading: boolean;
  searchText: string;
  sortBy: SortOption;
  inStockOnly: boolean;
  hasActiveFilters: boolean;
  onOpenMobileFilter: () => void;
  onSearchChange: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onToggleInStock: () => void;
  onResetFilters: () => void;
}

const ProductsFilterBar = ({
  activeCategory,
  totalMatchingCount,
  loading,
  searchText,
  sortBy,
  inStockOnly,
  hasActiveFilters,
  onOpenMobileFilter,
  onSearchChange,
  onSortChange,
  onToggleInStock,
  onResetFilters,
}: ProductsFilterBarProps) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          {activeCategory?.cateImage && (
            <img
              src={resolveProductImageUrl(activeCategory.cateImage)}
              alt={activeCategory.name}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {activeCategory ? activeCategory.name : "All Products"}
              </h1>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {loading
                  ? "..."
                  : `${totalMatchingCount} ${
                      totalMatchingCount === 1 ? "item" : "items"
                    }`}
              </span>
            </div>
            <p className="m-0 mt-1 text-xs text-slate-500 sm:text-sm">
              {activeCategory?.description ||
                "Browse our curated collection with live stock and quick filtering."}
            </p>
          </div>
        </div>

        {/* Mobile Filter Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onOpenMobileFilter}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700"
          >
            <SlidersHorizontal size={16} />
            <span>
              Filters
              {activeCategory ? `: ${activeCategory.name}` : ""}
            </span>
          </button>
        </div>
      </div>

      {/* Search, Sort, In Stock Row */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          allowClear
          value={searchText}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by product name or SKU..."
          prefix={<Search size={16} className="text-slate-400" />}
          className="w-full sm:flex-1 sm:min-w-52"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <Select<SortOption>
            value={sortBy}
            onChange={onSortChange}
            className="w-44"
            options={[
              { label: "Newest First", value: "newest" },
              { label: "Oldest First", value: "oldest" },
              { label: "Price: Low to High", value: "price-asc" },
              { label: "Price: High to Low", value: "price-desc" },
              { label: "Name: A to Z", value: "name-asc" },
            ]}
          />

          <button
            type="button"
            onClick={onToggleInStock}
            className={`inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition ${
              inStockOnly
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Filter size={15} />
            <span>In Stock Only</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              title="Reset all filters"
              className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsFilterBar;
