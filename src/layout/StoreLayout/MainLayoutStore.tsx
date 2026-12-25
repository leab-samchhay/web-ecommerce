import { useEffect, useRef, useState } from "react";
import { Dropdown, type MenuProps } from "antd";
import {
  Box,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import StoreFooter from "../../components/store/StoreFooter";
import { useAuth } from "../../context/AuthContext";
import { useAppSelector } from "../../store/hooks";

type NavItem = { label: string; to: string };

const NAV_ITEMS: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Products", to: "/productStore" },
  { label: "Wishlist", to: "/wishlistStore" },
  { label: "Cart", to: "/cartStore" },
];

const MainLayoutStore = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { user, roles, isAuthenticated, hasRole, logout } = useAuth();
  const wishlistCount = useAppSelector((state) => state.wishlist.items.length);
  const cartCount = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const isAdminUser = hasRole(["SuperAdmin", "Admin", "Manager"]);

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    navigate(
      trimmed ? `/productStore?q=${encodeURIComponent(trimmed)}` : "/productStore"
    );
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
      if (window.innerWidth >= 1024) setSearchOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const accountMenuItems: MenuProps["items"] = [
    {
      key: "profile-header",
      disabled: true,
      label: (
        <div className="py-1">
          <p className="m-0 text-sm font-semibold text-slate-900">
            {user?.firstName || user?.username || "Customer"}
          </p>
          <p className="m-0 text-xs text-slate-500">
            {roles[0] || "Member"}
          </p>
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
            onClick: () => navigate("/dashboard"),
          },
        ]
      : []),
    {
      key: "wishlist",
      icon: <Heart size={15} />,
      label: `My Favorites (${wishlistCount})`,
      onClick: () => navigate("/wishlistStore"),
    },
    {
      key: "cart",
      icon: <ShoppingCart size={15} />,
      label: `Shopping Cart (${cartCount})`,
      onClick: () => navigate("/cartStore"),
    },
    { type: "divider" },
    {
      key: "logout",
      danger: true,
      icon: <LogOut size={15} />,
      label: "Sign Out",
      onClick: () => void handleLogout(),
    },
  ];

  const iconBtn =
    "relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600 active:scale-95 sm:h-10 sm:w-10";

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 to-white text-slate-900">
      {/* ===== Navbar ===== */}
      <header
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
            onClick={() => setMenuOpen(false)}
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
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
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
                    {(user?.firstName || user?.username || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                  <span className="max-w-24 truncate">
                    {user?.firstName || user?.username || "Account"}
                  </span>
                </button>
              </Dropdown>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/login")}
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
              onClick={() => setMenuOpen(true)}
              className={`${iconBtn} md:hidden`}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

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

      {/* ===== Mobile drawer ===== */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            onClick={() => setMenuOpen(false)}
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
                onClick={() => setMenuOpen(false)}
                className={iconBtn}
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMenuOpen(false)}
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
              {isAdminUser && (
                <NavLink
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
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
                        {user?.firstName || user?.username || "Account"}
                      </p>
                      <p className="m-0 text-xs text-slate-500">
                        {roles[0] || "Member"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void handleLogout();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/login");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <LogIn size={16} />
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ===== Page content ===== */}
      <main
        key={pathname}
        className="page-enter mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-4 sm:py-7 lg:px-6"
      >
        <Outlet />
      </main>

      <StoreFooter />
    </div>
  );
};

export default MainLayoutStore;
