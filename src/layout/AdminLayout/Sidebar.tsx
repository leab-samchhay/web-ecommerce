import { useEffect, type ReactNode } from "react";
import {
  LayoutDashboard,
  Users,
  Package,
  Images,
  FolderTree,
  ShoppingCart,
  ShoppingBag,
  Truck,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  X,
  Store,
  Heart,
  Palette,
  SwatchBook,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

type NavItem = {
    label: string;
    icon: ReactNode;
    to: string;
};

const mainMenu: NavItem[] = [
    { label: "Dashboard", to: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { label: "Products", to: "/dashboard/product", icon: <Package size={20} /> },
    { label: "ProductsImage", to: "/dashboard/productImage", icon: <Images size={20} /> },
    { label: "Category", to: "/dashboard/category", icon: <FolderTree size={20} /> },
    { label: "Colors", to: "/dashboard/color", icon: <Palette size={20} /> },
    { label: "Product Colors", to: "/dashboard/productColor", icon: <SwatchBook size={20} /> },
    { label: "Wishlists", to: "/dashboard/wishlists", icon: <Heart size={20} /> },
    { label: "Sales", to: "/sale", icon: <ShoppingCart size={20} /> },
    { label: "Purchases", to: "/purchase", icon: <ShoppingBag size={20} /> },
    { label: "Customers", to: "/customer", icon: <Users size={20} /> },
    { label: "Suppliers", to: "/supplier", icon: <Truck size={20} /> },
    { label: "Reports", to: "/report", icon: <BarChart3 size={20} /> },
];

const systemMenu: NavItem[] = [
    { label: "Settings", to: "/setting", icon: <Settings size={20} /> },
];

interface SidebarProps {
    open: boolean; // mobile drawer
    collapsed: boolean; // desktop icon-only mode
    onClose: () => void;
    onToggleCollapse: () => void;
}

const Sidebar = ({ open, collapsed, onClose, onToggleCollapse }: SidebarProps) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    // Close drawer with Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    // Lock page scroll while the drawer is open
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
        document.body.style.overflow = "";
        };
    }, [open]);

    // Hide text when the desktop sidebar is collapsed
    const hideWhenCollapsed = collapsed ? "lg:hidden" : "";

    return (
        <>
            {/* Overlay (mobile) */}
            <div
                onClick={onClose}
                aria-hidden="true"
                className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
                open ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
            />

            {/* Sidebar */}
            <aside
                aria-label="Main navigation"
                className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-slate-900 text-white transition-all duration-300 ease-out lg:max-w-none lg:translate-x-0 ${
                open ? "translate-x-0" : "-translate-x-full"
                } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
            >
                {/* Desktop collapse toggle */}
                <button
                    onClick={onToggleCollapse}
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className="absolute -right-3 top-5 hidden h-6 w-6 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:flex"
                >
                    <ChevronLeft
                        size={14}
                        className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
                    />
                </button>

                {/* Logo */}
                <div
                    className={`flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5 ${
                        collapsed ? "lg:justify-center lg:px-0" : ""
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-600 p-2 shadow-lg shadow-blue-600/30">
                            <Store size={22} />
                        </div>
                        <h1 className={`text-lg font-bold tracking-wide ${hideWhenCollapsed}`}>
                            My Inventory
                        </h1>
                    </div>

                    {/* Close button (mobile) */}
                    <button
                        onClick={onClose}
                        aria-label="Close menu"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-5 pl-3 [scrollbar-width:thin] [scrollbar-color:theme(colors.slate.700)_transparent]">
                    <SectionLabel collapsed={collapsed}>Main menu</SectionLabel>

                    <ul className="space-y-1">
                        {mainMenu.map((item) => (
                            <li key={item.to}>
                                <SidebarItem {...item} collapsed={collapsed} onClick={onClose} />
                            </li>
                        ))}
                    </ul>

                    <div className="mt-8">
                        <SectionLabel collapsed={collapsed}>System</SectionLabel>
                        <ul className="space-y-1">
                            {systemMenu.map((item) => (
                                <li key={item.to}>
                                    <SidebarItem {...item} collapsed={collapsed} onClick={onClose} />
                                </li>
                            ))}
                        </ul>
                    </div>
                </nav>

                {/* Logout */}
                <div className="shrink-0 border-t border-slate-800 p-3">
                    <button
                        onClick={handleLogout}
                        title={collapsed ? "Logout" : undefined}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
                        collapsed ? "lg:justify-center lg:px-0" : ""
                        }`}
                    >
                        <LogOut size={20} className="shrink-0" />
                        <span className={hideWhenCollapsed}>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

/* ---------- Helpers ---------- */

const SectionLabel = ({
    children,
    collapsed,
}: {
    children: ReactNode;
    collapsed: boolean;
}) => (
    <>
        <p
            className={`mb-2 px-3 text-xs font-semibold tracking-wider text-slate-500 ${
                collapsed ? "lg:hidden" : ""
            }`}
        >
            {children}
        </p>
        {/* Thin divider shown instead of the label when collapsed */}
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
        end={to === "/dashboard"}
        title={collapsed ? label : undefined}
        onClick={onClick}
        className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-l-sm py-2 pl-3 pr-0 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            collapsed ? "lg:justify-center lg:px-0" : ""
        } ${
                isActive
                ? "bg-white text-blue-700 shadow-lg shadow-blue-900/40"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`
        }
    >
        <span className="shrink-0">{icon}</span>
        <span className={collapsed ? "lg:hidden" : ""}>{label}</span>
    </NavLink>
);

export default Sidebar;