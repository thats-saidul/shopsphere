import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import AdminRoute from "./routes/AdminRoute";
import Layout from "./components/Layout";
import { ProductProvider } from "./context/ProductContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { OrdersProvider } from "./context/OrdersContext";
import { UserProvider } from "./context/UserContext";
import { RecentlyViewedProvider } from "./context/RecentlyViewedContext";
import { CouponProvider } from "./context/CouponContext";
import { getHomePath } from "./utils/auth";

// Each page below becomes its own file, downloaded only when it is opened
const Products = lazy(() => import("./pages/Products"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const AddProduct = lazy(() => import("./pages/AddProduct"));
const EditProduct = lazy(() => import("./pages/EditProduct"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Orders = lazy(() => import("./pages/Orders"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Profile = lazy(() => import("./pages/Profile"));
const Users = lazy(() => import("./pages/Users"));
const AddUser = lazy(() => import("./pages/AddUser"));
const EditUser = lazy(() => import("./pages/EditUser"));
const RecentlyViewed = lazy(() => import("./pages/RecentlyViewed"));

// Admin Dashboard: a layout with tabs + one page per tab
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminOverview = lazy(() => import("./pages/admin/Overview"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminInventory = lazy(() => import("./pages/admin/AdminInventory"));
const AdminCustomers = lazy(() => import("./pages/admin/AdminCustomers"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminCoupons = lazy(() => import("./pages/admin/AdminCoupons"));

// "/" → the right first page (checked every time, so it is never out of date)
function HomeRedirect() {
  return <Navigate to={getHomePath()} replace />;
}

function App() {
  return (
    <>
      {/* Place where toast messages appear. Works on every page */}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2500,
          style: { borderRadius: "10px", fontSize: "14px" },
          success: {
            iconTheme: { primary: "#ffc20e", secondary: "#151515" },
          },
        }}
      />

      <Routes>
        {/* Public: only when there is no token */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Protected: token exists → Layout (Sidebar + Topbar) → page */}
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <ProductProvider>
                {/* Coupons first: the cart needs them */}
                <CouponProvider>
                  <CartProvider>
                    <WishlistProvider>
                      <OrdersProvider>
                        <UserProvider>
                          <RecentlyViewedProvider>
                            <Layout />
                          </RecentlyViewedProvider>
                        </UserProvider>
                      </OrdersProvider>
                    </WishlistProvider>
                  </CartProvider>
                </CouponProvider>
              </ProductProvider>
            }
          >
            {/* Admin only: customers are sent to /products */}
            <Route element={<AdminRoute />}>
              <Route path="/dashboard" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="inventory" element={<AdminInventory />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="coupons" element={<AdminCoupons />} />
              </Route>
              <Route path="/users" element={<Users />} />
              <Route path="/users/add" element={<AddUser />} />
              <Route path="/users/:id/edit" element={<EditUser />} />
            </Route>

            {/* Everyone (admin + customers) */}
            <Route path="/products" element={<Products />} />
            <Route path="/products/add" element={<AddProduct />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/products/:id/edit" element={<EditProduct />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/recently-viewed" element={<RecentlyViewed />} />
          </Route>
        </Route>

        {/* Home (/) → admin: Admin Dashboard, customer: Products */}
        <Route path="/" element={<HomeRedirect />} />

        {/* Any other URL → 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;