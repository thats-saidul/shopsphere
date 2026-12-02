import { Navigate, Outlet } from "react-router-dom";
import { getHomePath, getToken } from "../utils/auth";

function PublicRoute() {
  const token = getToken();

  // Token exists → no need for the login page.
  // Admin goes to the Admin Dashboard, a customer goes to Products
  if (token) {
    return <Navigate to={getHomePath()} replace />;
  }

  return <Outlet />;
}

export default PublicRoute;