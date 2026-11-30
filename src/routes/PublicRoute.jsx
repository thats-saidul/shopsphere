import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../utils/auth";

function PublicRoute() {
  const token = getToken();

  // Token exists → no need for the login page, go to products
  if (token) {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;