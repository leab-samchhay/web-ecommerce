import { useState } from "react";
import {
  ChevronDown,
  FolderTree,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  User,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import type { CategoryModel } from "../../model/CategoryModel";

export interface StoreNavItem {
  label: string;
  to: string;
}

interface MobileNavDrawerProps {
  open: boolean;
  navItems: StoreNavItem[];
  categories: CategoryModel[];
  isAuthenticated: boolean;
  isAdminUser: boolean;
  displayName: string;
  roleLabel: string;
  onClose: () => void;
  onNavigate: (to: string) => void;
  onLogout: () => void;
}

const MobileNavDrawer = ({
  open,
  navItems,
  categories,
  isAuthenticated,
  isAdminUser,
  displayName,
  roleLabel,
  onClose,
  onNavigate,
  onLogout,
}: MobileNavDrawerProps) => {
  const [mobileCatOpen, setMobileCatOpen] = useState(false);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 md:hidden">
      <div
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-slate-900/45 backdrop-blur-sm"
      />
      <aside className="animate-slide-in-right absolute right-0 top-0 flex h-full w-72 max-w-[85%] flex-col bg-white p-5 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <span className="font-display text-lg font-bold tracking-tight">
            Shop<span className="text-blue-600">Ease</span>
          </span>
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-slate-50"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Mobile Categories Accordion */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/60">
            <button
              type="button"
              onClick={() => setMobileCatOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium text-slate-700"
            >
              <span>Category ({categories.length})</span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  mobileCatOpen ? "rotate-180 text-blue-600" : "text-slate-400"
                }`}
              />
            </button>
            {mobileCatOpen && (
              <div className="custom-scrollbar max-h-52 space-y-1 overflow-y-auto px-2 pb-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      setMobileCatOpen(false);
                      onNavigate(`/productStore?category=${cat.id}`);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-600 transition hover:bg-white hover:text-blue-600"
                  >
                    <FolderTree size={14} className="shrink-0 text-slate-400" />
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {isAdminUser && (
            <NavLink
              to="/dashboard"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
            >
              <LayoutDashboard size={17} />
              <span>Admin Dashboard</span>
            </NavLink>
          )}
        </nav>

        <div className="mt-auto space-y-2 border-t border-slate-100 pt-4">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
                <User size={18} className="text-blue-600" />
                <div className="min-w-0">
                  <p className="m-0 truncate text-sm font-semibold text-slate-900">
                    {displayName}
                  </p>
                  <p className="m-0 text-xs text-slate-500">{roleLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate("/ordersStore");
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
              >
                <History size={16} />
                <span>Order History</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate("/login");
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};

export default MobileNavDrawer;
