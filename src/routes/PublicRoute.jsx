import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../utils/auth";

function PublicRoute() {
  const token = getToken();

  // Token ache tahole ar login page lagbe na, products e pathao
  if (token) {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;