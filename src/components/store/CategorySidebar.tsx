import { useState, type ReactNode } from "react";
import {
  Cable,
  Camera,
  FolderTree,
  Gamepad2,
  Headphones,
  Laptop,
  LayoutGrid,
  Monitor,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  Tablet,
  Watch,
} from "lucide-react";
import type { CategoryModel } from "../../model/CategoryModel";
import { resolveProductImageUrl } from "../../utils/apiError";

interface CategorySidebarProps {
  categories: CategoryModel[];
  selectedCategory: string;
  totalProductCount: number;
  productCountByCategory: Record<number, number>;
  loading?: boolean;
  onSelectCategory: (categoryId: string) => void;
}

const getCategoryIcon = (name: string, slug: string): ReactNode => {
  const text = `${name} ${slug}`.toLowerCase();

  if (/phone|mobile|iphone|android/.test(text)) return <Smartphone size={17} />;
  if (/laptop|notebook|macbook|computer|pc/.test(text))
    return <Laptop size={17} />;
  if (/tablet|ipad/.test(text)) return <Tablet size={17} />;
  if (/audio|headphone|earphone|earbud|speaker|sound/.test(text))
    return <Headphones size={17} />;
  if (/watch|wearable|smartwatch/.test(text)) return <Watch size={17} />;
  if (/camera|photo|lens/.test(text)) return <Camera size={17} />;
  if (/game|gaming|console/.test(text)) return <Gamepad2 size={17} />;
  if (/monitor|tv|screen|display/.test(text)) return <Monitor size={17} />;
  if (/cable|charger|adapter|accessor|power/.test(text))
    return <Cable size={17} />;
  if (/fashion|cloth|shirt|apparel|wear/.test(text)) return <Shirt size={17} />;
  if (/home|living|furniture|decor/.test(text)) return <Sofa size={17} />;
  if (/beauty|skin|care|cosmetic/.test(text)) return <Sparkles size={17} />;

  return <FolderTree size={17} />;
};

const CategorySidebar = ({
  categories,
  selectedCategory,
  totalProductCount,
  productCountByCategory,
  loading = false,
  onSelectCategory,
}: CategorySidebarProps) => {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const isAllSelected = selectedCategory === "all";

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-900">
          Categories
        </h2>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
          {categories.length}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : (
        <nav
          aria-label="Product categories"
          className="custom-scrollbar max-h-[calc(100vh-15rem)] space-y-1 overflow-y-auto pr-0.5"
        >
          {/* All Categories */}
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            aria-current={isAllSelected ? "true" : undefined}
            className={`group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
              isAllSelected
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className={`shrink-0 transition-colors ${
                  isAllSelected
                    ? "text-blue-400"
                    : "text-slate-400 group-hover:text-blue-600"
                }`}
              >
                <LayoutGrid size={17} />
              </span>
              <span className="truncate">All Categories</span>
            </span>

            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors ${
                isAllSelected
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-500 group-hover:bg-white"
              }`}
            >
              {totalProductCount}
            </span>
          </button>

          {/* Individual Categories */}
          {categories.map((cat) => {
            const active = selectedCategory === String(cat.id);
            const count = productCountByCategory[cat.id] ?? 0;
            const imageSrc = resolveProductImageUrl(cat.cateImage);
            const showImage = Boolean(imageSrc) && !failedImages[cat.id];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(String(cat.id))}
                aria-current={active ? "true" : undefined}
                className={`group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {showImage ? (
                    <img
                      src={imageSrc}
                      alt={cat.name}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [cat.id]: true }))
                      }
                      className="h-6 w-6 shrink-0 rounded-md border border-slate-200/70 bg-white object-contain"
                    />
                  ) : (
                    <span
                      className={`shrink-0 transition-colors ${
                        active
                          ? "text-blue-400"
                          : "text-slate-400 group-hover:text-blue-600"
                      }`}
                    >
                      {getCategoryIcon(cat.name, cat.slug)}
                    </span>
                  )}
                  <span className="truncate">{cat.name}</span>
                </span>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-500 group-hover:bg-white"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};

export default CategorySidebar;
