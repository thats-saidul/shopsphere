import { Navigate, Outlet } from "react-router-dom";
import { isAdmin } from "../utils/auth";

// Pages inside this route are only for the admin.
// A customer who types the URL is sent to the products page.
function AdminRoute() {
  if (!isAdmin()) {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;