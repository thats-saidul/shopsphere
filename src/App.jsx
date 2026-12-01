import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Login";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Wishlist from "./pages/Wishlist";
import Profile from "./pages/Profile";
import Users from "./pages/Users";
import AddUser from "./pages/AddUser";
import EditUser from "./pages/EditUser";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import Layout from "./components/Layout";
import { ProductProvider } from "./context/ProductContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { OrdersProvider } from "./context/OrdersContext";
import { UserProvider } from "./context/UserContext";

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
                <CartProvider>
                  <WishlistProvider>
                    <OrdersProvider>
                      <UserProvider>
                        <Layout />
                      </UserProvider>
                    </OrdersProvider>
                  </WishlistProvider>
                </CartProvider>
              </ProductProvider>
            }
          >
            <Route path="/products" element={<Products />} />
            <Route path="/products/add" element={<AddProduct />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/products/:id/edit" element={<EditProduct />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/users" element={<Users />} />
            <Route path="/users/add" element={<AddUser />} />
            <Route path="/users/:id/edit" element={<EditUser />} />
          </Route>
        </Route>

        {/* Home (/) → redirect to products */}
        <Route path="/" element={<Navigate to="/products" replace />} />

        {/* Any other URL → 404 page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;