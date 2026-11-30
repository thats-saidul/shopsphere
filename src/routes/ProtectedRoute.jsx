import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../utils/auth";

function ProtectedRoute() {
  const token = getToken();

  // No token → send the user to the login page
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Token exists → show the pages inside this route
  return <Outlet />;
}

export default ProtectedRoute;