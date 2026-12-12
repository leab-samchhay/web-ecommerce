import { Route, Routes } from "react-router-dom";
import Dashboard from "../pages/adminPages/dashboard/Dashboard";
import ProductList from "../pages/adminPages/products/ProductList";
import ProtecedRoute from "./ProtecedRoute";
import MainLayout from "../layout/AdminLayout/MainLayout";
import MainLayoutStore from "../layout/StoreLayout/MainLayoutStore";
import ProductsPage from "../pages/storePages/ProductsPage";
import CartPage from "../pages/storePages/CartPage";
import HomePage from "../pages/storePages/HomePage";
import CategoryList from "../pages/adminPages/category/CategoryList";
import ProductImageList from "../pages/adminPages/productImage/ProductImageList";

const AppRoute = () => {
  return (
    <Routes>
      <Route element={<ProtecedRoute />}>
        <Route path="/dashboard" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="product" element={<ProductList />} />
          <Route path="category" element={<CategoryList/>} />
          <Route path="productImage" element={<ProductImageList/>} />
        </Route>
      </Route>

      <Route path="/" element={<MainLayoutStore />}>
        <Route index element={<HomePage />} />
        <Route path="productStore" element={<ProductsPage />} />
        <Route path="cartStore" element={<CartPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoute;
