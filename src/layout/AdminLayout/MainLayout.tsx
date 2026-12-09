import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Bell, Menu, Search } from "lucide-react";
import Sidebar from "./Sidebar";

// Turn "/products/new" into "Products"
const getTitle = (pathname: string) => {
  const segment = pathname.split("/").filter(Boolean)[0];
  if (!segment) return "Dashboard";
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
};

const MainLayout = () => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const { pathname } = useLocation();

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Left Sidebar */}
            <Sidebar
                open={mobileOpen}
                collapsed={collapsed}
                onClose={() => setMobileOpen(false)}
                onToggleCollapse={() => setCollapsed((c) => !c)}
            />

            {/* Main Content Area */}
            <div
                className={`overflow-hidden flex min-h-screen min-w-0 flex-col transition-[margin] duration-300 ${
                    collapsed ? "lg:ml-20" : "lg:ml-64"
                }`}
            >
                {/* Navbar */}
                <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md sm:px-6">
                    {/* Menu button (mobile / tablet) */}
                    <button
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open menu"
                        className="-ml-2 rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
                    >
                        <Menu size={22} />
                    </button>

                    {/* Page title */}
                    <h2 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                        {getTitle(pathname)}
                    </h2>

                    {/* Search (tablet and up) */}
                    <div className="relative ml-auto hidden w-full max-w-xs md:block lg:max-w-sm">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="search"
                            placeholder="Search products, customers…"
                            className="w-full rounded-xl border border-slate-200 bg-slate-100/70 py-2 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                        />
                    </div>

                    {/* Right actions */}
                    <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
                        {/* Search icon (mobile only) */}
                        <button
                            aria-label="Search"
                            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden"
                        >
                            <Search size={20} />
                        </button>

                        <button
                            aria-label="Notifications"
                            className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                            <Bell size={20} />
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                        </button>

                        <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block" />

                        <button className="flex items-center gap-3 rounded-xl p-1 pr-2 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:pr-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 font-semibold text-white">
                                A
                            </span>
                            <span className="hidden text-left leading-tight sm:block">
                                <span className="block text-sm font-semibold text-slate-800">
                                    Admin
                                </span>
                                <span className="block text-xs text-slate-500">
                                    Administrator
                                </span>
                            </span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-5 ">
                    <div key={pathname} className="overflow-auto px-5 page-enter mx-auto w-full max-w-7xl bg-white shadow-sm border-1 border-black/10 h-156 rounded-lg">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;