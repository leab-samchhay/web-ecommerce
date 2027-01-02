import { useEffect, useRef, useState } from "react";
import { Dropdown, type MenuProps } from "antd";
import {
  Box,
  ChevronDown,
  Heart,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import type { CategoryModel } from "../../model/CategoryModel";
import type { StoreNavItem } from "./MobileNavDrawer";
import NavbarCategoryMegaMenu from "./NavbarCategoryMegaMenu";

interface StoreNavbarProps {
  scrolled: boolean;
  navItems: StoreNavItem[];
  categories: CategoryModel[];
  wishlistCount: number;
  cartCount: number;
  isAuthenticated: boolean;
  isAdminUser: boolean;
  displayName: string;
  roleLabel: string;
  menuOpen: boolean;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  onNavigate: (to: string) => void;
  onLogout: () => void;
}

const StoreNavbar = ({
  scrolled,
  navItems,
  categories,
  wishlistCount,
  cartCount,
  isAuthenticated,
  isAdminUser,
  displayName,
  roleLabel,
  menuOpen,
  onOpenMenu,
  onCloseMenu,
  onNavigate,
  onLogout,
}: StoreNavbarProps) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setSearchOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    onNavigate(
      trimmed ? `/productStore?q=${encodeURIComponent(trimmed)}` : "/productStore"
    );
  };

  const accountMenuItems: MenuProps["items"] = [
    {
      key: "profile-header",
      disabled: true,
      label: (
        <div className="py-1">
          <p className="m-0 text-sm font-semibold text-slate-900">
            {displayName}
          </p>
          <p className="m-0 text-xs text-slate-500">{roleLabel}</p>
        </div>
      ),
    },
    { type: "divider" },
    ...(isAdminUser
      ? [
          {
            key: "dashboard",
            icon: <LayoutDashboard size={15} />,
            label: "Admin Dashboard",
            onClick: () => onNavigate("/dashboard"),
          },
        ]
      : []),
    {
      key: "orders",
      icon: <History size={15} />,
      label: "Order History",
      onClick: () => onNavigate("/ordersStore"),
    },
    {
      key: "wishlist",
      icon: <Heart size={15} />,
      label: `My Favorites (${wishlistCount})`,
      onClick: () => onNavigate("/wishlistStore"),
    },
    {
      key: "cart",
      icon: <ShoppingCart size={15} />,
      label: `Shopping Cart (${cartCount})`,
      onClick: () => onNavigate("/cartStore"),
    },
    { type: "divider" },
    {
      key: "logout",
      danger: true,
      icon: <LogOut size={15} />,
      label: "Sign Out",
      onClick: onLogout,
    },
  ];

  const iconBtn =
    "relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 active:scale-95 sm:h-10 sm:w-10";

  return (
    <header
      onMouseLeave={() => setCategoryOpen(false)}
      className={`animate-nav-drop sticky top-0 z-30 transition-all duration-300 ${
        scrolled
          ? "border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl"
          : "border-b border-slate-200/40 bg-white/75 backdrop-blur-md"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 transition-all duration-300 sm:gap-4 sm:px-4 lg:gap-6 lg:px-6 ${
          scrolled ? "h-14" : "h-16"
        }`}
      >
        {/* Logo */}
        <NavLink
          to="/"
          onClick={onCloseMenu}
          className="group flex shrink-0 items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 transition-transform duration-300 group-hover:scale-105">
            <Box size={18} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Shop<span className="text-blue-600">Ease</span>
          </span>
        </NavLink>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex lg:gap-2">
          <NavLink
            to="/"
            end
            onMouseEnter={() => setCategoryOpen(false)}
            className={({ isActive }) =>
              `group relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 lg:px-4 ${
                isActive
                  ? "bg-blue-50/80 text-blue-600"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
              }`
            }
          >
            Home
          </NavLink>

          {/* Category Hover Trigger */}
          <button
            type="button"
            onMouseEnter={() => setCategoryOpen(true)}
            onClick={() => {
              setCategoryOpen(false);
              onNavigate("/productStore");
            }}
            aria-expanded={categoryOpen}
            className={`group relative inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 lg:px-4 ${
              categoryOpen
                ? "bg-blue-50/80 text-blue-600"
                : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
            }`}
          >
            <span>Category</span>
            <ChevronDown
              size={15}
              className={`transition-transform duration-200 ${
                categoryOpen ? "rotate-180 text-blue-600" : "text-slate-400"
              }`}
            />
          </button>

          {navItems
            .filter((item) => item.to !== "/")
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onMouseEnter={() => setCategoryOpen(false)}
                className={({ isActive }) =>
                  `group relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 lg:px-4 ${
                    isActive
                      ? "bg-blue-50/80 text-blue-600"
                      : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
        </nav>

        {/* Right side */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-1.5">
          {/* Desktop search (lg+) */}
          <form
            onSubmit={handleSearchSubmit}
            className="group hidden items-center gap-2 rounded-full border border-slate-200/80 bg-slate-100/70 px-3.5 py-1.5 transition-all duration-300 focus-within:border-blue-500/50 focus-within:bg-white focus-within:shadow-sm focus-within:ring-4 focus-within:ring-blue-500/10 lg:flex"
          >
            <Search
              size={16}
              className="text-slate-400 transition-colors group-focus-within:text-blue-600"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-40 bg-transparent text-sm text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:w-56 xl:w-48 xl:focus:w-64"
            />
          </form>

          {/* Search toggle (below lg) */}
          <button
            type="button"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((v) => !v)}
            className={`${iconBtn} lg:hidden`}
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {/* Wishlist */}
          <NavLink
            to="/wishlistStore"
            aria-label="Wishlist"
            className={`${iconBtn} hidden sm:flex`}
          >
            <Heart size={19} />
            {wishlistCount > 0 && (
              <span
                key={wishlistCount}
                className="animate-badge-pop absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-xs"
              >
                {wishlistCount}
              </span>
            )}
          </NavLink>

          {/* Cart */}
          <NavLink to="/cartStore" aria-label="Cart" className={iconBtn}>
            <ShoppingCart size={19} />
            {cartCount > 0 && (
              <span
                key={cartCount}
                className="animate-badge-pop absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white shadow-xs"
              >
                {cartCount}
              </span>
            )}
          </NavLink>

          {/* Account */}
          {isAuthenticated ? (
            <Dropdown
              menu={{ items: accountMenuItems }}
              trigger={["click"]}
              placement="bottomRight"
            >
              <button
                type="button"
                aria-label="Account menu"
                className="hidden cursor-pointer items-center gap-2 rounded-full border border-slate-200/80 bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 sm:flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-24 truncate">{displayName}</span>
              </button>
            </Dropdown>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate("/login")}
              className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 sm:inline-flex"
            >
              <LogIn size={14} />
              <span>Sign In</span>
            </button>
          )}

          {/* Hamburger (below md) */}
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={onOpenMenu}
            className={`${iconBtn} md:hidden`}
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      {/* Full-width Category Hover Mega-Menu */}
      <NavbarCategoryMegaMenu
        open={categoryOpen}
        categories={categories}
        onClose={() => setCategoryOpen(false)}
        onSelectCategory={(catId) =>
          onNavigate(catId ? `/productStore?category=${catId}` : "/productStore")
        }
      />

      {/* Mobile / tablet search row */}
      {searchOpen && (
        <div className="animate-row-in border-t border-slate-100 bg-white/95 px-3 pb-3 pt-2 sm:px-4 lg:hidden">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-6xl items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10"
          >
            <Search size={16} className="text-slate-400" />
            <input
              ref={searchRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
            >
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
};

export default StoreNavbar;
