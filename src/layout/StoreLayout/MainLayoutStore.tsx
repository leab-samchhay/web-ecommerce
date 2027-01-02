import { useEffect, useState } from "react";
import { notification } from "antd";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import MobileNavDrawer, {
  type StoreNavItem,
} from "../../components/store/MobileNavDrawer";
import StoreFooter from "../../components/store/StoreFooter";
import StoreNavbar from "../../components/store/StoreNavbar";
import { useAuth } from "../../context/AuthContext";
import { useRealtimeUpdates } from "../../hooks/useRealtimeUpdates";
import type { CategoryModel } from "../../model/CategoryModel";
import { CategoryService } from "../../services/CategoryService";
import { useAppSelector } from "../../store/hooks";

const NAV_ITEMS: StoreNavItem[] = [
  { label: "Home", to: "/" },
  { label: "Products", to: "/productStore" },
  { label: "Wishlist", to: "/wishlistStore" },
  { label: "Orders", to: "/ordersStore" },
  { label: "Cart", to: "/cartStore" },
];

const MainLayoutStore = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { user, roles, isAuthenticated, hasRole, logout } = useAuth();
  const wishlistCount = useAppSelector((state) => state.wishlist.items.length);
  const cartCount = useAppSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  const isAdminUser = hasRole(["SuperAdmin", "Admin", "Manager"]);
  const displayName = user?.firstName || user?.username || "Account";
  const roleLabel = roles[0] || "Member";

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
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
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    CategoryService.getCategoryAll()
      .then((res) => {
        if (!cancelled && res.data?.success !== false) {
          setCategories((res.data?.data ?? []).filter((c) => c.isActive));
        }
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useRealtimeUpdates((evt) => {
    if (
      evt.type === "order_updated" &&
      user?.id &&
      (evt.userId ?? "").toLowerCase() === user.id.toLowerCase() &&
      evt.data?.orderNumber &&
      evt.data?.status &&
      evt.data.status !== "Pending"
    ) {
      notification.success({
        message: "Order Status Updated",
        description: `Order ${evt.data.orderNumber} is now ${evt.data.status}.`,
        placement: "topRight",
      });
    }
  });

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <StoreNavbar
        scrolled={scrolled}
        navItems={NAV_ITEMS}
        categories={categories}
        wishlistCount={wishlistCount}
        cartCount={cartCount}
        isAuthenticated={isAuthenticated}
        isAdminUser={isAdminUser}
        displayName={displayName}
        roleLabel={roleLabel}
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        onCloseMenu={() => setMenuOpen(false)}
        onNavigate={(to) => navigate(to)}
        onLogout={() => void handleLogout()}
      />

      <MobileNavDrawer
        open={menuOpen}
        navItems={NAV_ITEMS}
        categories={categories}
        isAuthenticated={isAuthenticated}
        isAdminUser={isAdminUser}
        displayName={displayName}
        roleLabel={roleLabel}
        onClose={() => setMenuOpen(false)}
        onNavigate={(to) => navigate(to)}
        onLogout={() => void handleLogout()}
      />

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
