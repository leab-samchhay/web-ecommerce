import { Box, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const CURRENT_YEAR = new Date().getFullYear();

const StoreFooter = () => {
  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30">
                <Box size={18} />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                Shop<span className="text-blue-400">Ease</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Curated electronics, modern accessories, and everyday essentials
              with transparent pricing and reliable support.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-emerald-400">
              <ShieldCheck size={14} />
              <span>100% Authentic Products</span>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/productStore"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlistStore"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link
                  to="/cartStore"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>Fast Nationwide Delivery</li>
              <li>7-Day Hassle-Free Returns</li>
              <li>Warranty &amp; Product Support</li>
              <li>
                <Link
                  to="/login"
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Member Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-blue-400" />
                <span>Phnom Penh, Cambodia</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-blue-400" />
                <span>+855 12 345 678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-blue-400" />
                <span>support@shopease.store</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p className="m-0">
            &copy; {CURRENT_YEAR} ShopEase. All rights reserved.
          </p>
          <p className="m-0">Built with care for modern online shopping.</p>
        </div>
      </div>
    </footer>
  );
};

export default StoreFooter;
