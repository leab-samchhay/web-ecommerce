import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Box, Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useAppSelector } from "../../store/hooks";

type NavItem = { label: string; to: string };

const NAV_ITEMS: NavItem[] = [
    { label: "Home", to: "/" },
    { label: "Product", to: "/productStore" },
    { label: "Cart", to: "/cartStore" },
];

const CART_COUNT = 1; // replace with the real cart count from your store

const MainLayoutStore = () => {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false); // mobile / tablet search row
    const searchRef = useRef<HTMLInputElement>(null);
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const { isAuthenticated, hasRole } = useAuth();
    const wishlistCount = useAppSelector((state) => state.wishlist.items.length);

    const handleAccountClick = () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        if (hasRole(["SuperAdmin", "Admin", "Manager"])) {
            navigate("/dashboard");
        } else {
            navigate("/"); // ឬទំព័រ Profile របស់ User
        }
    };

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Close menus when the route changes
    useEffect(() => {
        setMenuOpen(false);
        setSearchOpen(false);
    }, [pathname]);

    // Lock body scroll while the mobile drawer is open
    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    // Close drawer when resizing up to desktop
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

    const iconBtn =
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-700 transition-all duration-200 hover:scale-110 hover:bg-blue-50 hover:text-blue-600 active:scale-95 sm:h-10 sm:w-10";

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
            <style>{`
                @keyframes navDrop { from { opacity: 0; transform: translateY(-100%); } to { opacity: 1; transform: translateY(0); } }
                @keyframes pageIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes badgePop { 0% { transform: scale(0); } 70% { transform: scale(1.3); } 100% { transform: scale(1); } }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
                @keyframes rowIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
                @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
            `}</style>

            {/* ===== Navbar ===== */}
            <header
                style={{ animation: "navDrop .6s cubic-bezier(.2,.8,.2,1) both" }}
                className={`sticky top-0 z-30 transition-all duration-300 ${
                    scrolled
                        ? "border-b border-slate-200/70 bg-white/75 shadow-lg shadow-slate-900/5 backdrop-blur-xl"
                        : "border-b border-transparent bg-white/50 backdrop-blur-md shadow-xs"
                }`}
            >
                <div
                    className={`mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 transition-all duration-300 sm:gap-4 sm:px-4 lg:gap-6 lg:px-6 ${
                        scrolled ? "h-14" : "h-14 sm:h-16"
                    }`}
                >
                    {/* Logo */}
                    <NavLink to="/" className="group flex shrink-0 items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 sm:h-9 sm:w-9">
                            <Box size={18} />
                        </span>
                        <span className="text-base font-bold tracking-tight sm:text-lg">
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
                                    `group relative rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 lg:px-4 ${
                                        isActive ? "text-blue-600" : "text-slate-600 hover:text-slate-900"
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {item.label}
                                        <span
                                            className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-blue-600 transition-transform duration-300 lg:inset-x-4 ${
                                                isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                                            }`}
                                        />
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Right side */}
                    <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
                        {/* Desktop search (lg+) */}
                        <div className="group hidden items-center gap-2 rounded-full bg-slate-100/80 px-4 py-2 ring-1 ring-transparent transition-all duration-300 focus-within:bg-white focus-within:shadow-md focus-within:ring-blue-500/40 lg:flex">
                            <Search size={16} className="text-slate-400 transition-colors group-focus-within:text-blue-600" />
                            <input
                                type="text"
                                placeholder="Search for products..."
                                className="w-36 bg-transparent text-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:w-56 xl:w-44 xl:focus:w-64"
                            />
                        </div>

                        {/* Search toggle (below lg) */}
                        <button
                            aria-label="Search"
                            aria-expanded={searchOpen}
                            onClick={() => setSearchOpen((v) => !v)}
                            className={`${iconBtn} lg:hidden`}
                        >
                            {searchOpen ? <X size={20} /> : <Search size={20} />}
                        </button>

                        {/* Wishlist hidden on the smallest screens (it lives in the drawer) */}
                        <NavLink to="/wishlistStore" aria-label="Wishlist" className={`${iconBtn} hidden sm:flex`}>
                            <Heart size={20} className="transition-colors hover:fill-rose-500 hover:text-rose-500" />
                            {wishlistCount > 0 && (
                                <span
                                    key={wishlistCount}
                                    style={{ animation: "badgePop .4s ease-out both" }}
                                    className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white shadow"
                                >
                                    {wishlistCount}
                                </span>
                            )}
                        </NavLink>

                        <NavLink to="/cartStore" aria-label="Cart" className={iconBtn}>
                            <ShoppingCart size={20} />
                            {CART_COUNT > 0 && (
                                <span
                                    key={CART_COUNT}
                                    style={{ animation: "badgePop .4s ease-out both" }}
                                    className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 px-1 text-[10px] font-semibold text-white shadow"
                                >
                                    {CART_COUNT}
                                </span>
                            )}
                        </NavLink>

                        {/* <button onClick={() =>navigate("/dashboard")} aria-label="Account" className={`${iconBtn} hidden sm:flex`}>
                            <User size={20} />
                        </button> */}

                        <button onClick={handleAccountClick} aria-label="Account" className={`${iconBtn} hidden sm:flex`}>
                            <User size={20} />
                        </button>

                        {/* Hamburger (below md) */}
                        <button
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
                    <div
                        style={{ animation: "rowIn .25s ease-out both" }}
                        className="border-t border-slate-100 px-3 pb-3 pt-2 sm:px-4 lg:hidden"
                    >
                        <div className="mx-auto flex max-w-6xl items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5 ring-1 ring-transparent focus-within:bg-white focus-within:shadow-md focus-within:ring-blue-500/40">
                            <Search size={16} className="text-slate-400" />
                            <input
                                ref={searchRef}
                                type="text"
                                placeholder="Search for products..."
                                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                            />
                        </div>
                    </div>
                )}
            </header>

            {/* ===== Mobile drawer ===== */}
            {menuOpen && (
                <div className="fixed inset-0 z-40 md:hidden">
                    <div
                        onClick={() => setMenuOpen(false)}
                        style={{ animation: "fadeIn .25s ease-out both" }}
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                    />
                    <aside
                        style={{ animation: "slideIn .3s cubic-bezier(.2,.8,.2,1) both" }}
                        className="absolute right-0 top-0 flex h-full w-72 max-w-[85%] flex-col bg-white p-4 shadow-2xl"
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <span className="text-lg font-bold tracking-tight">
                                Shop<span className="text-blue-600">Ease</span>
                            </span>
                            <button aria-label="Close menu" onClick={() => setMenuOpen(false)} className={iconBtn}>
                                <X size={20} />
                            </button>
                        </div>

                        <nav className="flex flex-col gap-1">
                            {NAV_ITEMS.map((item, i) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.to === "/"}
                                    style={{ animation: `rowIn .35s ease-out ${0.08 * i + 0.1}s both` }}
                                    className={({ isActive }) =>
                                        `rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                                            isActive ? "bg-blue-50 text-blue-600" : "text-slate-700 hover:bg-slate-50"
                                        }`
                                    }
                                >
                                    {item.label}
                                </NavLink>
                            ))}
                        </nav>

                        {/* Items hidden from the top bar on small screens */}
                        <div className="mt-auto flex gap-2 border-t border-slate-100 pt-4">
                            <NavLink
                                to="/wishlistStore"
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-50 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                                <Heart size={18} /> Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ""}
                            </NavLink>
                            <button
                                type="button"
                                onClick={handleAccountClick}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-50 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                                <User size={18} /> Account
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* ===== Page content ===== */}
            <main
                key={pathname}
                style={{ animation: "pageIn .5s cubic-bezier(.2,.8,.2,1) both" }}
                className="mx-auto max-w-7xl px-3 py-4 sm:px-4 sm:py-6 lg:px-6"
            >
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayoutStore;