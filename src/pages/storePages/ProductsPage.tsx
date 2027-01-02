import { useCallback, useEffect, useMemo, useState } from "react";
import { Drawer, message } from "antd";
import { useNavigate, useSearchParams } from "react-router-dom";
import CategorySidebar from "../../components/store/CategorySidebar";
import ColorFilter from "../../components/store/ColorFilter";
import ProductDetailModal from "../../components/store/ProductDetailModal";
import ProductsFilterBar, {
  type SortOption,
} from "../../components/store/ProductsFilterBar";
import ProductsGridSection from "../../components/store/ProductsGridSection";
import { useStoreActions } from "../../hooks/useStoreActions";
import { useRealtimeUpdates } from "../../hooks/useRealtimeUpdates";
import type { CategoryModel } from "../../model/CategoryModel";
import type { ColorModel } from "../../model/ColorModel";
import type { ProductModel } from "../../model/ProductModel";
import { CategoryService } from "../../services/CategoryService";
import { ColorService } from "../../services/ColorService";
import { ProductService } from "../../services/ProductService";
import { extractApiErrorMessage } from "../../utils/apiError";

const ProductsPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("category") ?? "all";
  const selectedColor = searchParams.get("color") ?? "all";

  const [allProducts, setAllProducts] = useState<ProductModel[]>([]);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [colors, setColors] = useState<ColorModel[]>([]);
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

  const loadCatalog = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [prodRes, catRes, colorRes] = await Promise.all([
        ProductService.getAllProducts(),
        CategoryService.getCategoryAll(),
        ColorService.getColorsAll(),
      ]);

      if (prodRes.success) {
        setAllProducts((prodRes.data ?? []).filter((p) => p.isActive));
      } else if (!silent) {
        message.error(prodRes.message || "Failed to load products");
      }

      if (catRes.data?.success !== false) {
        setCategories((catRes.data?.data ?? []).filter((c) => c.isActive));
      }

      if (colorRes.data?.success !== false) {
        setColors((colorRes.data?.data ?? []).filter((c) => c.status === 1));
      }
    } catch (err) {
      if (!silent) {
        message.error(extractApiErrorMessage(err, "Failed to load products"));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useRealtimeUpdates((evt) => {
    if (evt.type === "catalog_updated") {
      void loadCatalog(true);
    }
  });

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
      if (
        selectedColor !== "all" &&
        !item.productColors?.some((pc) => String(pc.colorId) === selectedColor)
      ) {
        return false;
      }
      if (inStockOnly && item.stock <= 0) {
        return false;
      }
      if (keyword) {
        const matchesName = item.name?.toLowerCase().includes(keyword);
        const matchesSku = item.sku?.toLowerCase().includes(keyword);
        const matchesBarcode = item.barcode?.toLowerCase().includes(keyword);
        const matchesCat = item.categoryResponse?.name
          ?.toLowerCase()
          .includes(keyword);
        const matchesDesc = item.description?.toLowerCase().includes(keyword);
        if (!matchesName && !matchesSku && !matchesBarcode && !matchesCat && !matchesDesc) {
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
          return a.sellingPrice - b.sellingPrice;
        case "price-desc":
          return b.sellingPrice - a.sellingPrice;
        case "name-asc":
          return (a.name ?? "").localeCompare(b.name ?? "");
        case "newest":
        default:
          return b.id - a.id;
      }
    });
  }, [allProducts, searchText, selectedCategory, selectedColor, inStockOnly, sortBy]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const updateSearchParam = (key: string, value: string, allValue = "all") => {
    setCurrentPage(1);
    const next = new URLSearchParams(searchParams);
    if (!value || value === allValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const handleCategorySelect = (catValue: string) => {
    setMobileFilterOpen(false);
    updateSearchParam("category", catValue);
  };

  const handleColorSelect = (colorValue: string) => {
    setMobileFilterOpen(false);
    updateSearchParam("color", colorValue);
  };

  const handleSearchChange = (value: string) => {
    updateSearchParam("q", value, "");
  };

  const resetFilters = () => {
    setSortBy("newest");
    setInStockOnly(false);
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedColor !== "all" ||
    searchText.trim().length > 0 ||
    inStockOnly ||
    sortBy !== "newest";

  const filterKey = `${selectedCategory}-${selectedColor}-${sortBy}-${inStockOnly}-${currentPage}-${searchText.trim()}`;

  const sidebarContent = (
    <div className="space-y-4">
      <CategorySidebar
        categories={categories}
        selectedCategory={selectedCategory}
        totalProductCount={allProducts.length}
        productCountByCategory={productCountByCategory}
        loading={loading}
        onSelectCategory={handleCategorySelect}
      />
      <ColorFilter
        colors={colors}
        selectedColor={selectedColor}
        loading={loading}
        onSelectColor={handleColorSelect}
      />
    </div>
  );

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

      <Drawer
        title="Filters"
        placement="left"
        size="default"
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        styles={{ body: { padding: 16, backgroundColor: "#f8fafc" } }}
      >
        {sidebarContent}
      </Drawer>

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        <aside className="hidden shrink-0 md:sticky md:top-20 md:block md:w-56 lg:w-64 xl:w-[270px]">
          {sidebarContent}
        </aside>

        <div className="min-w-0 flex-1 space-y-5">
          <ProductsFilterBar
            activeCategory={activeCategoryObj}
            totalMatchingCount={filteredProducts.length}
            loading={loading}
            searchText={searchText}
            sortBy={sortBy}
            inStockOnly={inStockOnly}
            hasActiveFilters={hasActiveFilters}
            onOpenMobileFilter={() => setMobileFilterOpen(true)}
            onSearchChange={handleSearchChange}
            onSortChange={(val) => {
              setSortBy(val);
              setCurrentPage(1);
            }}
            onToggleInStock={() => {
              setInStockOnly((v) => !v);
              setCurrentPage(1);
            }}
            onResetFilters={resetFilters}
          />

          <ProductsGridSection
            loading={loading}
            filterKey={filterKey}
            paginatedProducts={paginatedProducts}
            totalFilteredCount={filteredProducts.length}
            currentPage={currentPage}
            pageSize={pageSize}
            togglingProductIds={togglingProductIds}
            isFavorite={isFavorite}
            onToggleFavorite={(id) => void toggleFavorite(id)}
            onAddToCart={(p) => navigate(`/pageDetail/${p.id}`, { state: { product: p } })}
            onQuickView={setQuickViewProduct}
            onResetFilters={resetFilters}
            onPageChange={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
