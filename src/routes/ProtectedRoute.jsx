import { Navigate, Outlet } from "react-router-dom";
import { getToken } from "../utils/auth";

function ProtectedRoute() {
  const token = getToken();

  // Token na thakle login page e pathao
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Token ache tahole ei route er bhitorer page dekhao
  return <Outlet />;
}

export default ProtectedRoute;