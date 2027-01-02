import { useEffect, type ReactNode } from "react";
import {
  ArrowLeftRight,
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  FolderTree,
  Heart,
  Images,
  LayoutDashboard,
  MonitorPlay,
  Package,
  Palette,
  ShoppingBag,
  Store,
  SwatchBook,
  Truck,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

type NavItem = {
  label: string;
  icon: ReactNode;
  to: string;
};

const overviewMenu: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: <LayoutDashboard size={19} /> },
];

const catalogMenu: NavItem[] = [
  { label: "Products", to: "/dashboard/product", icon: <Package size={19} /> },
  {
    label: "Product Images",
    to: "/dashboard/productImage",
    icon: <Images size={19} />,
  },
  {
    label: "Categories",
    to: "/dashboard/category",
    icon: <FolderTree size={19} />,
  },
  { label: "Colors", to: "/dashboard/color", icon: <Palette size={19} /> },
  {
    label: "Product Colors",
    to: "/dashboard/productColor",
    icon: <SwatchBook size={19} />,
  },
  { label: "Wishlists", to: "/dashboard/wishlists", icon: <Heart size={19} /> },
  {
    label: "Banner Slides",
    to: "/dashboard/banner",
    icon: <MonitorPlay size={19} />,
  },
  {
    label: "Suppliers",
    to: "/dashboard/supplier",
    icon: <Truck size={19} />,
  },
  {
    label: "Purchases",
    to: "/dashboard/purchase",
    icon: <ClipboardList size={19} />,
  },
  {
    label: "Orders",
    to: "/dashboard/order",
    icon: <ShoppingBag size={19} />,
  },
  {
    label: "Stock Movements",
    to: "/dashboard/stockMovement",
    icon: <ArrowLeftRight size={19} />,
  },
];

interface SidebarProps {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

const Sidebar = ({
  open,
  collapsed,
  onClose,
  onToggleCollapse,
}: SidebarProps) => {

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const hideWhenCollapsed = collapsed ? "lg:hidden" : "";

  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Sidebar */}
      <aside
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-slate-900 text-white transition-all duration-300 ease-out lg:max-w-none lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        {/* Collapse toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-5 hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 shadow-sm transition hover:border-blue-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:flex"
        >
          <ChevronLeft
            size={14}
            className={`transition-transform duration-300 ${
              collapsed ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Brand */}
        <div
          className={`flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-5 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-600/30">
              <Store size={19} />
            </div>
            <div className={hideWhenCollapsed}>
              <h1 className="m-0 text-base font-bold tracking-tight text-white">
                ShopEase
              </h1>
              <span className="block text-[11px] font-medium text-slate-400">
                Admin Panel
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="custom-scrollbar flex-1 overflow-y-auto px-3 py-5">
          <SectionLabel collapsed={collapsed}>Overview</SectionLabel>
          <ul className="space-y-1">
            {overviewMenu.map((item) => (
              <li key={item.to}>
                <SidebarItem
                  {...item}
                  collapsed={collapsed}
                  onClick={onClose}
                />
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <SectionLabel collapsed={collapsed}>Catalog</SectionLabel>
            <ul className="space-y-1">
              {catalogMenu.map((item) => (
                <li key={item.to}>
                  <SidebarItem
                    {...item}
                    collapsed={collapsed}
                    onClick={onClose}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <SectionLabel collapsed={collapsed}>Storefront</SectionLabel>
            <ul className="space-y-1">
              <li>
                <SidebarItem
                  label="Visit Store"
                  to="/"
                  icon={<ExternalLink size={19} />}
                  collapsed={collapsed}
                  onClick={onClose}
                />
              </li>
            </ul>
          </div>
        </nav>

      </aside>
    </>
  );
};

const SectionLabel = ({
  children,
  collapsed,
}: {
  children: ReactNode;
  collapsed: boolean;
}) => (
  <>
    <p
      className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${
        collapsed ? "lg:hidden" : ""
      }`}
    >
      {children}
    </p>
    {collapsed && (
      <div className="mx-3 mb-2 hidden border-t border-slate-800 lg:block" />
    )}
  </>
);

interface SidebarItemProps extends NavItem {
  collapsed?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({
  icon,
  label,
  to,
  collapsed = false,
  onClick,
}: SidebarItemProps) => (
  <NavLink
    to={to}
    end={to === "/dashboard" || to === "/"}
    title={collapsed ? label : undefined}
    onClick={onClick}
    className={({ isActive }) =>
      `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        collapsed ? "lg:justify-center lg:px-0" : ""
      } ${
        isActive
          ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
      }`
    }
  >
    <span className="shrink-0">{icon}</span>
    <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>{label}</span>
  </NavLink>
);

export default Sidebar;
