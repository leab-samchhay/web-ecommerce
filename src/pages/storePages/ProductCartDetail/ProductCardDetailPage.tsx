import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight, Package } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useStoreActions } from "../../../hooks/useStoreActions";
import type { ProductImageModel } from "../../../model/ProductImageModel";
import type { ProductModel } from "../../../model/ProductModel";
import { ProductImageService } from "../../../services/ProductImageService";
import { ProductService } from "../../../services/ProductService";
import { resolveProductImageUrl } from "../../../utils/apiError";
import ProductDetailTabs, { type DetailTab } from "./ProductDetailTabs";
import ProductImageGallery, { type GalleryImage } from "./ProductImageGallery";
import ProductPurchasePanel from "./ProductPurchasePanel";
import ProductSellerSidebar from "./ProductSellerSidebar";

const ProductCardDetailPage = () => {
  const { id } = useParams<{ id?: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const stateProduct = (location.state as { product?: ProductModel } | null)
    ?.product;

  const [product, setProduct] = useState<ProductModel | null>(
    stateProduct ?? null
  );
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const [loading, setLoading] = useState(!stateProduct);
  const [error, setError] = useState<string | null>(null);

  const { togglingProductIds, isFavorite, toggleFavorite, handleAddToCart } =
    useStoreActions();

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      try {
        setError(null);
        const parsedId = id ? Number(id) : stateProduct?.id;

        if (!stateProduct || (id && stateProduct.id !== Number(id))) {
          setLoading(true);
        }

        let loadedProduct: ProductModel | null = null;

        if (parsedId && !Number.isNaN(parsedId)) {
          const res = await ProductService.getProductById(parsedId);
          if (res.success && res.data) {
            loadedProduct = res.data;
          }
        } else {
          const res = await ProductService.getProducts(1, 1);
          if (res.success) {
            const firstActive = (res.data?.data ?? []).find((p) => p.isActive);
            loadedProduct = firstActive ?? res.data?.data?.[0] ?? null;
          }
        }

        if (cancelled) return;

        if (loadedProduct) {
          setProduct(loadedProduct);
          setSelectedColorId(loadedProduct.productColors?.[0]?.colorId ?? null);
          setQuantity(1);
          setActiveImageIndex(0);
        } else if (!stateProduct) {
          setError("Product not found.");
        }
      } catch {
        if (!cancelled && !stateProduct) {
          setError("Failed to load product details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadProduct();
    return () => {
      cancelled = true;
    };
  }, [id, stateProduct]);

  useEffect(() => {
    if (!product?.id) return;
    let cancelled = false;

    const loadImages = async () => {
      const items: GalleryImage[] = [];
      const seenUrls = new Set<string>();

      const pushImage = (
        key: string,
        rawUrl: string | File | undefined,
        isPrimary: boolean
      ) => {
        if (typeof rawUrl !== "string") return;
        const resolved = resolveProductImageUrl(rawUrl);
        if (!resolved || seenUrls.has(resolved)) return;
        seenUrls.add(resolved);
        items.push({ id: key, url: resolved, isPrimary });
      };

      try {
        const res = await ProductImageService.getProductImageAll();
        if (cancelled) return;

        const raw = res.data?.data as unknown;
        const allImages: ProductImageModel[] = Array.isArray(raw)
          ? raw
          : Array.isArray((raw as { data?: ProductImageModel[] })?.data)
            ? (raw as { data: ProductImageModel[] }).data
            : [];

        const productImgs = allImages
          .filter((img) => img.productId === product.id)
          .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));

        for (const img of productImgs) {
          pushImage(`img-${img.id}`, img.imageUrl, Boolean(img.isPrimary));
        }
      } catch {
        // Fall back to product.imageResponse below
      }

      if (product.imageResponse?.imageUrl) {
        pushImage(
          `primary-${product.imageResponse.id}`,
          product.imageResponse.imageUrl,
          true
        );
      }

      if (!cancelled) {
        items.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
        setGalleryImages(items);
        setActiveImageIndex(0);
      }
    };

    void loadImages();
    return () => {
      cancelled = true;
    };
  }, [product?.id, product?.imageResponse]);

  const colors = product?.productColors ?? [];
  const specs = product?.specifications ?? [];

  const activeColor = useMemo(() => {
    if (colors.length === 0) return null;
    return colors.find((c) => c.colorId === selectedColorId) ?? colors[0] ?? null;
  }, [colors, selectedColorId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-64 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" />
            <div className="h-24 animate-pulse rounded bg-slate-100" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <Package className="mb-3 h-12 w-12 text-slate-300" />
        <h2 className="text-lg font-semibold text-slate-900">
          {error ?? "Product not found"}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          The product you are looking for may have been removed or is unavailable.
        </p>
        <Link
          to="/productStore"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <ArrowLeft size={16} />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    handleAddToCart(product, {
      quantity,
      color: activeColor,
    });
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) return;
    handleAddToCart(product, {
      quantity,
      color: activeColor,
    });
    navigate("/cartStore");
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:text-sm"
      >
        <Link to="/" className="transition hover:text-blue-600">
          Home
        </Link>
        <ChevronRight size={14} className="text-slate-400" />
        <Link to="/productStore" className="transition hover:text-blue-600">
          Products
        </Link>
        {product.categoryResponse?.name && (
          <>
            <ChevronRight size={14} className="text-slate-400" />
            <Link
              to={`/productStore?category=${product.categoryId}`}
              className="transition hover:text-blue-600"
            >
              {product.categoryResponse.name}
            </Link>
          </>
        )}
        <ChevronRight size={14} className="text-slate-400" />
        <span className="line-clamp-1 font-medium text-slate-800">
          {product.name}
        </span>
      </nav>

      {/* Main Product Section */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <ProductImageGallery
            productName={product.name}
            images={galleryImages}
            activeIndex={activeImageIndex}
            onSelectIndex={setActiveImageIndex}
          />

          <ProductPurchasePanel
            product={product}
            colors={colors}
            activeColor={activeColor}
            quantity={quantity}
            isFavorite={isFavorite(product.id)}
            isTogglingFavorite={togglingProductIds.includes(product.id)}
            onSelectColor={setSelectedColorId}
            onChangeQuantity={setQuantity}
            onAddToCart={handleAdd}
            onBuyNow={handleBuyNow}
            onToggleFavorite={() => void toggleFavorite(product.id)}
          />
        </div>
      </section>

      {/* Bottom Tabs & Store Sidebar */}
      <section className="grid gap-6 lg:grid-cols-12">
        <ProductDetailTabs
          description={product.description}
          specifications={specs}
          activeTab={activeTab}
          onChangeTab={setActiveTab}
        />

        <ProductSellerSidebar />
      </section>
    </div>
  );
};

export default ProductCardDetailPage;
