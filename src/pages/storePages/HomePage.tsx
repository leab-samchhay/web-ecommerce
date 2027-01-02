import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ProductCard from "../../components/store/ProductCard";
import ProductDetailModal from "../../components/store/ProductDetailModal";
import { useStoreActions } from "../../hooks/useStoreActions";
import { useRealtimeUpdates } from "../../hooks/useRealtimeUpdates";
import type { ProductModel } from "../../model/ProductModel";
import { ProductService } from "../../services/ProductService";
import Category from "./Category";
import HeroSection from "./HeroSection";

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: "Fast Delivery",
    desc: "Quick dispatch nationwide",
  },
  {
    icon: ShieldCheck,
    title: "Verified Quality",
    desc: "100% genuine products",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    desc: "7-day return guarantee",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    desc: "Friendly help every day",
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductModel | null>(
    null
  );

  const {
    togglingProductIds,
    isFavorite,
    toggleFavorite,
    handleAddToCart,
  } = useStoreActions();

  const loadFeatured = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await ProductService.getProducts(1, 8);
      if (res.success) {
        const active = (res.data?.data ?? []).filter((p) => p.isActive);
        setFeaturedProducts(active);
      }
    } catch {
      if (!silent) setFeaturedProducts([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeatured();
  }, [loadFeatured]);

  useRealtimeUpdates((evt) => {
    if (evt.type === "catalog_updated") {
      void loadFeatured(true);
    }
  });

  return (
    <div className="space-y-12 pb-4">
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

      {/* Hero Carousel */}
      <HeroSection />

      {/* Categories Showcase */}
      <Category />

      {/* Featured Products */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Sparkles size={13} />
              Curated Selection
            </span>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Featured Products
            </h2>
          </div>
          <Link
            to="/productStore"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
          >
            <span>Explore Catalog</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100"
              />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-sm text-slate-500">
              No active products available right now. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={isFavorite(product.id)}
                isTogglingFavorite={togglingProductIds.includes(product.id)}
                onToggleFavorite={(id) => void toggleFavorite(id)}
                onAddToCart={(p) => navigate(`/pageDetail/${p.id}`, { state: { product: p } })}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* Bottom Promotional Banner */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/30">
              Member Perks
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Save your favorite items and track stock anytime
            </h2>
            <p className="text-sm text-slate-300">
              Build your wishlist, compare product specifications, and check out
              effortlessly across any device.
            </p>
          </div>
          <Link
            to="/productStore"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-md transition hover:bg-blue-50"
          >
            <span>Start Shopping</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Trust Features Strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {TRUST_FEATURES.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.title}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-colors hover:border-blue-200"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-semibold text-slate-900">
                  {feat.title}
                </h3>
                <p className="truncate text-xs text-slate-500">{feat.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

    </div>
  );
};

export default HomePage;
