import { useEffect, useMemo, useState } from "react";
import { Spin, Tag } from "antd";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  FolderTree,
  Heart,
  Images,
  Package,
  Palette,
  SwatchBook,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { CategoryModel } from "../../../model/CategoryModel";
import type { ColorModel } from "../../../model/ColorModel";
import type { ProductModel } from "../../../model/ProductModel";
import type { WishlistsModel } from "../../../model/WishlistsModel";
import { CategoryService } from "../../../services/CategoryService";
import { ColorService } from "../../../services/ColorService";
import { ProductService } from "../../../services/ProductService";
import { WishlistsService } from "../../../services/WishlistsService";
import { resolveProductImageUrl } from "../../../utils/apiError";

const QUICK_LINKS = [
  {
    title: "Manage Products",
    desc: "Add, edit, and review product specs",
    to: "/dashboard/product",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Categories",
    desc: "Organize catalog structure",
    to: "/dashboard/category",
    icon: FolderTree,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Product Images",
    desc: "Upload and set primary photos",
    to: "/dashboard/productImage",
    icon: Images,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Product Colors",
    desc: "Configure color variants & stock",
    to: "/dashboard/productColor",
    icon: SwatchBook,
    color: "bg-amber-50 text-amber-600",
  },
];

const Dashboard = () => {
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [colors, setColors] = useState<ColorModel[]>([]);
  const [wishlists, setWishlists] = useState<WishlistsModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadMetrics = async () => {
      try {
        setLoading(true);
        const [prodRes, catRes, colorRes, wishRes] = await Promise.allSettled([
          ProductService.getAllProducts(),
          CategoryService.getCategoryAll(),
          ColorService.getColorsAll(),
          WishlistsService.getWishlistsAll(),
        ]);

        if (cancelled) return;

        if (prodRes.status === "fulfilled" && prodRes.value.success) {
          setProducts(prodRes.value.data ?? []);
        }
        if (catRes.status === "fulfilled" && catRes.value.data?.success !== false) {
          setCategories(catRes.value.data?.data ?? []);
        }
        if (colorRes.status === "fulfilled" && colorRes.value.data?.success !== false) {
          setColors(colorRes.value.data?.data ?? []);
        }
        if (wishRes.status === "fulfilled" && wishRes.value.data?.success !== false) {
          setWishlists(wishRes.value.data?.data ?? []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadMetrics();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.isActive).length;
    const totalStock = products.reduce((sum, p) => sum + (p.stock ?? 0), 0);
    const inventoryValue = products.reduce(
      (sum, p) => sum + Number(p.costPrice ?? 0) * (p.stock ?? 0),
      0
    );
    const lowStock = products.filter((p) => (p.stock ?? 0) <= 5);
    const recentProducts = [...products]
      .sort((a, b) => b.id - a.id)
      .slice(0, 5);

    return {
      activeProducts,
      totalStock,
      inventoryValue,
      lowStock,
      recentProducts,
    };
  }, [products]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <Spin size="large" />
        <span className="text-sm text-slate-400">Loading store analytics...</span>
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Total Products",
      value: products.length,
      sub: `${stats.activeProducts} active`,
      icon: Package,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Categories",
      value: categories.length,
      sub: `${categories.filter((c) => c.isActive).length} active`,
      icon: FolderTree,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Inventory Value",
      value: `$${stats.inventoryValue.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: `${stats.totalStock} total units`,
      icon: DollarSign,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Colors & Wishlists",
      value: `${colors.length} / ${wishlists.length}`,
      sub: "Colors / Saved items",
      icon: Palette,
      accent: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="space-y-6 p-5 sm:p-6">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-blue-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {card.label}
                  </p>
                  <p className="m-0 mt-2 text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                  <p className="m-0 mt-1 text-xs text-slate-500">{card.sub}</p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Shortcuts */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-blue-300 hover:bg-white hover:shadow-sm"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="m-0 truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                  {item.title}
                </h4>
                <p className="m-0 truncate text-xs text-slate-500">{item.desc}</p>
              </div>
              <ArrowRight
                size={15}
                className="shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </Link>
          );
        })}
      </div>

      {/* Recent Products & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Products */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="m-0 text-base font-semibold text-slate-900">
              Recent Products
            </h3>
            <Link
              to="/dashboard/product"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {stats.recentProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No products created yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentProducts.map((product) => {
                const img = resolveProductImageUrl(
                  product.imageResponse?.imageUrl
                );
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                        {img ? (
                          <img
                            src={img}
                            alt={product.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Package size={16} className="text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="m-0 truncate text-sm font-semibold text-slate-900">
                          {product.name}
                        </p>
                        <p className="m-0 text-xs text-slate-500">
                          {product.categoryResponse?.name ?? "Uncategorized"} •{" "}
                          {product.sku}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-bold text-slate-900">
                        ${Number(product.sellingPrice).toFixed(2)}
                      </span>
                      <Tag color={product.isActive ? "green" : "red"}>
                        {product.isActive ? "Active" : "Inactive"}
                      </Tag>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500" />
              <h3 className="m-0 text-base font-semibold text-slate-900">
                Low Stock Alerts
              </h3>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              {stats.lowStock.length}
            </span>
          </div>

          {stats.lowStock.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-10 text-center text-xs text-slate-500">
              All products have healthy stock levels.
            </div>
          ) : (
            <div className="space-y-2.5">
              {stats.lowStock.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/60 bg-amber-50/40 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="m-0 truncate text-xs font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="m-0 text-[11px] text-slate-500">
                      SKU: {item.sku}
                    </p>
                  </div>
                  <Tag color={item.stock === 0 ? "red" : "orange"}>
                    {item.stock} left
                  </Tag>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 border-t border-slate-100 pt-3">
            <Link
              to="/dashboard/wishlists"
              className="flex items-center justify-between text-xs font-medium text-slate-500 hover:text-blue-600"
            >
              <span className="inline-flex items-center gap-1.5">
                <Heart size={13} className="text-rose-500" />
                Total Customer Wishlists
              </span>
              <span className="font-semibold text-slate-900">
                {wishlists.length}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
