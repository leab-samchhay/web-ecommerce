import { Route, Routes } from "react-router-dom"
import Dashboard from "../../pages/adminPages/dashboard/Dashboard"
import ProductList from "../../pages/adminPages/products/ProductList"
import ProtecedRoute from "./ProtecedRoute"
import MainLayout from "../../layout/AdminLayout/MainLayout"
import MainLayoutStore from "../../layout/StoreLayout/MainLayoutStore"
import ProductsPage from "../../pages/storePages/ProductsPage"
import CartPage from "../../pages/storePages/CartPage"
import HomePage from "../../pages/storePages/HomePage"

const AppRoute = () => {
    return (
        <Routes>
            <Route element={<ProtecedRoute/>}>
                <Route path="/dashboard" element={<MainLayout/>}>
                    <Route index element={<Dashboard/>} />
                    <Route path="product" element={<ProductList/>}/>
                </Route>
            </Route>

            <Route path="/" element={<MainLayoutStore/>} >
                <Route index element={<HomePage/>} />
                <Route path="productStore" element={<ProductsPage/>} />
                <Route path="cartStore" element={<CartPage/>} />
            </Route>
        </Routes>
    )
}

export default AppRoute