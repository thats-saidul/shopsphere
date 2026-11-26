import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Users from "./pages/Users";
import AddUser from "./pages/AddUser";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import Layout from "./components/Layout";
import { ProductProvider } from "./context/ProductContext";

function App() {
  return (
    <Routes>
      {/* Public: shudhu token na thakle */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Protected: token thakle → Layout (Sidebar + Topbar) → page */}
      <Route element={<ProtectedRoute />}>
        <Route
          element={
            <ProductProvider>
              <Layout />
            </ProductProvider>
          }
        >
          <Route path="/products" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/users" element={<Users />} />
          <Route path="/users/add" element={<AddUser />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  );
}

export default App;