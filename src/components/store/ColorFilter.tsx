import { Palette } from "lucide-react";
import type { ColorModel } from "../../model/ColorModel";

interface ColorFilterProps {
  colors: ColorModel[];
  selectedColor: string;
  loading?: boolean;
  onSelectColor: (colorId: string) => void;
}

const ColorFilter = ({
  colors,
  selectedColor,
  loading = false,
  onSelectColor,
}: ColorFilterProps) => {
  const isAllSelected = selectedColor === "all";

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="m-0 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
          <Palette size={15} className="text-slate-500" />
          <span>Colors</span>
        </h2>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
          {colors.length}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-9 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : colors.length === 0 ? (
        <p className="m-0 text-xs text-slate-400">No colors available</p>
      ) : (
        <div className="flex flex-col space-y-1" role="group" aria-label="Filter by color">
          <button
            type="button"
            onClick={() => onSelectColor("all")}
            aria-pressed={isAllSelected}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
              isAllSelected
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
            }`}
          >
            <span
              className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                isAllSelected
                  ? "border-white/60 bg-linear-to-tr from-rose-400 via-amber-300 to-blue-400"
                  : "border-slate-300 bg-linear-to-tr from-rose-400 via-amber-300 to-blue-400"
              }`}
            />
            <span className="truncate">All Colors</span>
          </button>

          {colors.map((color) => {
            const active = selectedColor === String(color.id);
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => onSelectColor(active ? "all" : String(color.id))}
                aria-pressed={active}
                title={color.name}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                    active ? "border-white/60" : "border-slate-300"
                  }`}
                  style={{ backgroundColor: color.hexCode || "#CBD5E1" }}
                />
                <span className="truncate">{color.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ColorFilter;
