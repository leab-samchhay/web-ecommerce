import { useState } from "react";
import { Dropdown, type MenuProps } from "antd";
import {
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard Overview",
    subtitle: "Monitor inventory health, catalog metrics, and recent items",
  },
  "/dashboard/product": {
    title: "Products",
    subtitle: "Manage products, pricing, stock, and specifications",
  },
  "/dashboard/productImage": {
    title: "Product Images",
    subtitle: "Upload and organize primary and gallery images",
  },
  "/dashboard/category": {
    title: "Categories",
    subtitle: "Organize products into storefront categories",
  },
  "/dashboard/color": {
    title: "Colors",
    subtitle: "Manage global color options and hex codes",
  },
  "/dashboard/productColor": {
    title: "Product Colors",
    subtitle: "Assign color variants and quantities to products",
  },
  "/dashboard/wishlists": {
    title: "Wishlists",
    subtitle: "View and manage customer saved favorites",
  },
  "/dashboard/banner": {
    title: "Banner Slides",
    subtitle: "Manage homepage hero carousel slides and promotions",
  },
  "/dashboard/supplier": {
    title: "Suppliers",
    subtitle: "Manage supplier profiles, company contacts, and active status",
  },
  "/dashboard/purchase": {
    title: "Purchases",
    subtitle: "Create purchase orders, receive stock deliveries, and track status",
  },
  "/dashboard/purchase/create": {
    title: "Create Purchase",
    subtitle: "Select a supplier, add products, and save as pending",
  },
  "/dashboard/stockMovement": {
    title: "Stock Movements",
    subtitle: "Audit trail of inventory inflows and purchase receipts",
  },
};

const getPageMeta = (pathname: string) => {
  if (PAGE_TITLES[pathname]) {
    return PAGE_TITLES[pathname];
  }
  if (/^\/dashboard\/purchase\/\d+$/.test(pathname)) {
    return {
      title: "Purchase Details",
      subtitle: "Inspect purchase items, receiving progress, and stock movements",
    };
  }
  const lastSegment = pathname.split("/").filter(Boolean).pop() ?? "Dashboard";
  return {
    title: lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1),
    subtitle: "Store management workspace",
  };
};

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, roles, logout } = useAuth();

  const meta = getPageMeta(pathname);
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    "Admin";
  const roleLabel = roles[0] || "Administrator";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "store",
      icon: <ExternalLink size={15} />,
      label: "View Storefront",
      onClick: () => navigate("/"),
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

  return (
    <div className="min-h-screen bg-slate-100/70">
      <Sidebar
        open={mobileOpen}
        collapsed={collapsed}
        onClose={() => setMobileOpen(false)}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />

      <div
        className={`flex min-h-screen min-w-0 flex-col transition-[margin] duration-300 ${
          collapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="-ml-1 cursor-pointer rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <h2 className="m-0 truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {meta.title}
              </h2>
              <p className="m-0 hidden truncate text-xs text-slate-500 sm:block">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 sm:inline-flex"
            >
              <ExternalLink size={14} />
              <span>Storefront</span>
            </button>

            <Dropdown
              menu={{ items: userMenuItems }}
              trigger={["click"]}
              placement="bottomRight"
            >
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white py-1 pl-1.5 pr-2.5 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-xs">
                  {avatarInitial}
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-32 truncate text-xs font-semibold text-slate-800">
                    {displayName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <ShieldCheck size={11} className="text-blue-600" />
                    {roleLabel}
                  </span>
                </span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>
            </Dropdown>
          </div>
        </header>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div
            key={pathname}
            className="page-enter mx-auto w-full max-w-7xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
