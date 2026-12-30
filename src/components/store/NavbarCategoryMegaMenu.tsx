import { ArrowRight, FolderTree } from "lucide-react";
import type { CategoryModel } from "../../model/CategoryModel";
import { resolveProductImageUrl } from "../../utils/apiError";

interface NavbarCategoryMegaMenuProps {
  open: boolean;
  categories: CategoryModel[];
  onClose: () => void;
  onSelectCategory: (categoryId?: number) => void;
}

const NavbarCategoryMegaMenu = ({
  open,
  categories,
  onClose,
  onSelectCategory,
}: NavbarCategoryMegaMenuProps) => {
  return (
    <div
      className={`absolute left-0 top-full z-40 hidden w-full border-b border-slate-200/80 bg-white/95 shadow-xl shadow-slate-900/10 backdrop-blur-xl transition-all duration-200 ease-out md:block ${
        open
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-2 opacity-0"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <h3 className="m-0 text-sm font-bold uppercase tracking-wider text-slate-900">
              All Categories
            </h3>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {categories.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSelectCategory(undefined);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
          >
            <span>View All Products</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {categories.length === 0 ? (
          <p className="m-0 py-4 text-sm text-slate-500">
            No categories available.
          </p>
        ) : (
          <div className="custom-scrollbar py-1 grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {categories.map((cat) => {
              const imgSrc = resolveProductImageUrl(cat.cateImage);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectCategory(cat.id);
                  }}
                  className="group flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200/70 bg-slate-50/50 p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/50 hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-white">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={cat.name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-full w-full  object-contain transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <FolderTree
                        size={18}
                        className="text-slate-400 group-hover:text-blue-600"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-sm font-semibold text-slate-800 group-hover:text-blue-700">
                      {cat.name}
                    </p>
                    {cat.description && (
                      <p className="m-0 mt-0.5 truncate text-xs text-slate-500">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NavbarCategoryMegaMenu;
