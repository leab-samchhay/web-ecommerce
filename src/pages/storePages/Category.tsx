import { useEffect, useState } from "react";
import { ArrowRight, FolderTree, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { CategoryModel } from "../../model/CategoryModel";
import { CategoryService } from "../../services/CategoryService";
import { resolveProductImageUrl } from "../../utils/apiError";

const CATEGORY_ACCENTS = [
  "from-blue-500/10 to-indigo-500/10 text-blue-600 border-blue-200/70",
  "from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-200/70",
  "from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-200/70",
  "from-violet-500/10 to-purple-500/10 text-violet-600 border-violet-200/70",
  "from-rose-500/10 to-pink-500/10 text-rose-600 border-rose-200/70",
  "from-cyan-500/10 to-sky-500/10 text-cyan-600 border-cyan-200/70",
];

const Category = () => {
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    const loadCategories = async () => {
      try {
        const res = await CategoryService.getCategoryAll();
        if (!cancelled) {
          const list = (res.data?.data ?? []).filter((c) => c.isActive);
          setCategories(list);
        }
      } catch {
        if (!cancelled) setCategories([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && categories.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Sparkles size={13} />
            Browse by Category
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Shop Popular Categories
          </h2>
        </div>
        
        <Link
          to="/productStore"
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
        >
          <span>All Products</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((cat, idx) => {
            const accent = CATEGORY_ACCENTS[idx % CATEGORY_ACCENTS.length];
            const imageSrc = resolveProductImageUrl(cat.cateImage);
            const showImage = Boolean(imageSrc) && !failedImages[cat.id];

            return (
              <Link
                key={cat.id}
                to={`/productStore?category=${cat.id}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5"
              >
                {showImage ? (
                  <div className="flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                    <img
                      src={imageSrc}
                      alt={cat.name}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [cat.id]: true }))
                      }
                      className="rounded-sm h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div
                    className={`flex h-24 w-full items-center justify-center rounded-xl border bg-gradient-to-br ${accent}`}
                  >
                    <FolderTree
                      size={26}
                      className="transition-transform duration-200 group-hover:scale-110"
                    />
                  </div>
                )}

                <div className="mt-3">
                  <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                    {cat.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                    {cat.description || "Explore items"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Category;
