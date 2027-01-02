import { Route, Routes } from "react-router-dom";
import MainLayout from "../layout/AdminLayout/MainLayout";
import MainLayoutStore from "../layout/StoreLayout/MainLayoutStore";
import CategoryList from "../pages/adminPages/category/CategoryList";
import ColorList from "../pages/adminPages/color/ColorList";
import BannerList from "../pages/adminPages/banner/BannerList";
import Dashboard from "../pages/adminPages/dashboard/Dashboard";
import OrderListPage from "../pages/adminPages/order/OrderListPage";
import ProductColorList from "../pages/adminPages/productColor/ProductColorList";
import ProductImageList from "../pages/adminPages/productImage/ProductImageList";
import ProductList from "../pages/adminPages/products/ProductList";
import PurchaseCreatePage from "../pages/adminPages/purchase/PurchaseCreatePage";
import PurchaseDetailPage from "../pages/adminPages/purchase/PurchaseDetailPage";
import PurchaseList from "../pages/adminPages/purchase/PurchaseList";
import StockMovementList from "../pages/adminPages/stockMovement/StockMovementList";
import SupplierList from "../pages/adminPages/supplier/SupplierList";
import WishlistsList from "../pages/adminPages/wishlists/WishlistsList";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import NotFoundPage from "../pages/NotFoundPage";
import CartPage from "../pages/storePages/CartPage";
import CheckoutPage from "../pages/storePages/CheckoutPage";
import MyOrdersPage from "../pages/storePages/OrderProduct/MyOrdersPage";
import HomePage from "../pages/storePages/HomePage";
import ProductsPage from "../pages/storePages/ProductsPage";
import WishlistPage from "../pages/storePages/WishlistPage";
import AdminRoute from "./AdminRoute";
import ProtecedRoute from "./ProtecedRoute";
import ScrollToTop from "../components/ScrollToTop";
import ProductCardDetailPage from "../pages/storePages/ProductCartDetail/ProductCardDetailPage";

const AppRoute = () => {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtecedRoute />}>
        <Route
          element={<AdminRoute allowedRoles={["SuperAdmin", "Admin", "Manager"]} />}
        >
          <Route path="/dashboard" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="product" element={<ProductList />} />
            <Route path="category" element={<CategoryList />} />
            <Route path="productImage" element={<ProductImageList />} />
            <Route path="wishlists" element={<WishlistsList />} />
            <Route path="color" element={<ColorList />} />
            <Route path="productColor" element={<ProductColorList />} />
            <Route path="banner" element={<BannerList />} />
            <Route path="supplier" element={<SupplierList />} />
            <Route path="purchase" element={<PurchaseList />} />
            <Route path="purchase/create" element={<PurchaseCreatePage />} />
            <Route path="purchase/:id" element={<PurchaseDetailPage />} />
            <Route path="order" element={<OrderListPage />} />
            <Route path="stockMovement" element={<StockMovementList />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<MainLayoutStore />}>
        <Route index element={<HomePage />} />
        <Route path="productStore" element={<ProductsPage />} />
        <Route path="cartStore" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="ordersStore" element={<MyOrdersPage />} />
        <Route path="wishlistStore" element={<WishlistPage />} />
        <Route path="pageDetail" element={<ProductCardDetailPage />} />
        <Route path="pageDetail/:id" element={<ProductCardDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      </Routes>
    </>
  );
};

export default AppRoute;
