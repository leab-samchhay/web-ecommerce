import { useEffect, useMemo, useState } from "react";
import { Drawer, Input, Pagination, Select, message } from "antd";
import {
  Filter,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import CategorySidebar from "../../components/store/CategorySidebar";
import ProductCard from "../../components/store/ProductCard";
import ProductDetailModal from "../../components/store/ProductDetailModal";
import { useStoreActions } from "../../hooks/useStoreActions";
import type { CategoryModel } from "../../model/CategoryModel";
import type { ProductModel } from "../../model/ProductModel";
import { CategoryService } from "../../services/CategoryService";
import { ProductService } from "../../services/ProductService";
import { extractApiErrorMessage } from "../../utils/apiError";

type SortOption = "newest" | "oldest" | "price-asc" | "price-desc" | "name-asc";

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("category") ?? "all";

  const [allProducts, setAllProducts] = useState<ProductModel[]>([]);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [loading, setLoading] = useState(true);

  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductModel | null>(
    null
  );

  const { togglingProductIds, isFavorite, toggleFavorite, handleAddToCart } =
    useStoreActions();

  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes] = await Promise.all([
          ProductService.getAllProducts(),
          CategoryService.getCategoryAll(),
        ]);

        if (cancelled) return;

        if (prodRes.success) {
          setAllProducts((prodRes.data ?? []).filter((p) => p.isActive));
        } else {
          message.error(prodRes.message || "Failed to load products");
        }

        if (catRes.data?.success !== false) {
          setCategories((catRes.data?.data ?? []).filter((c) => c.isActive));
        }
      } catch (err) {
        if (!cancelled) {
          message.error(extractApiErrorMessage(err, "Failed to load products"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const productCountByCategory = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const product of allProducts) {
      if (product.categoryId != null) {
        counts[product.categoryId] = (counts[product.categoryId] ?? 0) + 1;
      }
    }
    return counts;
  }, [allProducts]);

  const activeCategoryObj = useMemo(
    () =>
      selectedCategory === "all"
        ? null
        : categories.find((c) => String(c.id) === selectedCategory) ?? null,
    [categories, selectedCategory]
  );

  const filteredProducts = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();

    const filtered = allProducts.filter((item) => {
      if (
        selectedCategory !== "all" &&
        String(item.categoryId ?? "") !== selectedCategory
      ) {
        return false;
      }
      if (inStockOnly && item.stock <= 0) {
        return false;
      }
      if (keyword) {
        const matchesName = item.name?.toLowerCase().includes(keyword);
        const matchesSku = item.sku?.toLowerCase().includes(keyword);
        const matchesCat = item.categoryResponse?.name
          ?.toLowerCase()
          .includes(keyword);
        const matchesDesc = item.description?.toLowerCase().includes(keyword);
        if (!matchesName && !matchesSku && !matchesCat && !matchesDesc) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return a.id - b.id;
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return (a.name ?? "").localeCompare(b.name ?? "");
        case "newest":
        default:
          return b.id - a.id;
      }
    });
  }, [allProducts, searchText, selectedCategory, inStockOnly, sortBy]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const handleCategorySelect = (catValue: string) => {
    setCurrentPage(1);
    setMobileFilterOpen(false);
    const next = new URLSearchParams(searchParams);
    if (catValue === "all") {
      next.delete("category");
    } else {
      next.set("category", catValue);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setCurrentPage(1);
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set("q", value);
    } else {
      next.delete("q");
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSortBy("newest");
    setInStockOnly(false);
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    searchText.trim().length > 0 ||
    inStockOnly ||
    sortBy !== "newest";

  return (
    <div className="min-w-0">
      <ProductDetailModal
        open={Boolean(quickViewProduct)}
        product={quickViewProduct}
        isFavorite={quickViewProduct ? isFavorite(quickViewProduct.id) : false}
        isTogglingFavorite={
          quickViewProduct
            ? togglingProductIds.includes(quickViewProduct.id)
            : false
        }
        onClose={() => setQuickViewProduct(null)}
        onToggleFavorite={(id) => void toggleFavorite(id)}
        onAddToCart={handleAddToCart}
      />

      {/* Mobile Category Drawer */}
      <Drawer
        title="Filter by Category"
        placement="left"
        size="default"
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        styles={{ body: { padding: 16, backgroundColor: "#f8fafc" } }}
      >
        <CategorySidebar
          categories={categories}
          selectedCategory={selectedCategory}
          totalProductCount={allProducts.length}
          productCountByCategory={productCountByCategory}
          loading={loading}
          onSelectCategory={handleCategorySelect}
        />
      </Drawer>

      {/* 2-Column Layout: Left Category Sidebar + Right Product Content */}
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Left Sidebar (Tablet & Desktop) */}
        <aside className="hidden shrink-0 md:sticky md:top-20 md:block md:w-56 lg:w-64 xl:w-[270px]">
          <CategorySidebar
            categories={categories}
            selectedCategory={selectedCategory}
            totalProductCount={allProducts.length}
            productCountByCategory={productCountByCategory}
            loading={loading}
            onSelectCategory={handleCategorySelect}
          />
        </aside>

        {/* Right Product Content */}
        <div className="min-w-0 flex-1 space-y-5">
          {/* Header & Filter Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    {activeCategoryObj ? activeCategoryObj.name : "All Products"}
                  </h1>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {loading
                      ? "..."
                      : `${filteredProducts.length} ${
                          filteredProducts.length === 1 ? "item" : "items"
                        }`}
                  </span>
                </div>
                <p className="m-0 mt-1 text-xs text-slate-500 sm:text-sm">
                  {activeCategoryObj?.description ||
                    "Browse our curated collection with live stock and quick filtering."}
                </p>
              </div>

              {/* Mobile Filter Trigger */}
              <div className="flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700"
                >
                  <SlidersHorizontal size={16} />
                  <span>
                    Categories
                    {activeCategoryObj ? `: ${activeCategoryObj.name}` : ""}
                  </span>
                </button>
              </div>
            </div>

            {/* Search, Sort, In Stock Row */}
            <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
              <Input
                allowClear
                value={searchText}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by product name or SKU..."
                prefix={<Search size={16} className="text-slate-400" />}
                className="w-full sm:flex-1 sm:min-w-52"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <Select<SortOption>
                  value={sortBy}
                  onChange={(val) => {
                    setSortBy(val);
                    setCurrentPage(1);
                  }}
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
                  onClick={() => {
                    setInStockOnly((v) => !v);
                    setCurrentPage(1);
                  }}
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
                    onClick={resetFilters}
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

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100"
                />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <PackageSearch size={28} />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                No matching products found
              </h2>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Try choosing a different category, clearing your search query, or
                turning off the In Stock filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <RotateCcw size={15} />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={isFavorite(product.id)}
                  isTogglingFavorite={togglingProductIds.includes(product.id)}
                  onToggleFavorite={(id) => void toggleFavorite(id)}
                  onAddToCart={(p) => handleAddToCart(p)}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {filteredProducts.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row">
              <span className="text-xs text-slate-500">
                Showing {(currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filteredProducts.length)} of{" "}
                {filteredProducts.length} products
              </span>
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={filteredProducts.length}
                pageSizeOptions={[8, 12, 24, 48]}
                showSizeChanger
                onChange={(page, size) => {
                  setCurrentPage(page);
                  setPageSize(size);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
