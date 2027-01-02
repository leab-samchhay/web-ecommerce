import { RotateCcw, ShieldCheck, Star, Store, Truck } from "lucide-react";
import { Link } from "react-router-dom";

const ProductSellerSidebar = () => {
  return (
    <aside className="space-y-4 lg:col-span-4">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <Store size={22} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              ShopEase Official Store
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span>4.8 • Verified Seller</span>
            </p>
          </div>
        </div>
        <Link
          to="/productStore"
          className="mt-4 flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
        >
          Browse All Products
        </Link>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 text-sm shadow-xs">
        <div className="flex items-center gap-3 text-slate-700">
          <ShieldCheck size={18} className="shrink-0 text-emerald-600" />
          <span>100% Authentic & Verified Quality</span>
        </div>
        <div className="flex items-center gap-3 text-slate-700">
          <Truck size={18} className="shrink-0 text-blue-600" />
          <span>Fast Nationwide Dispatch</span>
        </div>
        <div className="flex items-center gap-3 text-slate-700">
          <RotateCcw size={18} className="shrink-0 text-amber-600" />
          <span>7-Day Easy Return Policy</span>
        </div>
      </div>
    </aside>
  );
};

export default ProductSellerSidebar;
