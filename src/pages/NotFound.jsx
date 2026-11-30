import { Link, useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { getToken } from "../utils/auth";

function NotFound() {
  const { pathname } = useLocation(); // the wrong URL, e.g. /abc
  const loggedIn = !!getToken(); // true if a token exists

  return (
    <div className="min-h-screen bg-dark text-white flex flex-col items-center justify-center px-4 text-center">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="bg-primary p-2 rounded-lg">
          <ShoppingBag size={22} className="text-dark" />
        </div>
        <span className="text-xl font-bold">ShopSphere</span>
      </div>

      <h1 className="text-8xl font-extrabold text-primary">404</h1>
      <h2 className="mt-4 text-2xl font-semibold">Page not found</h2>

      <p className="mt-2 text-white/60 max-w-md break-all">
        The page <span className="text-white">{pathname}</span> does not exist.
      </p>

      <Link
        to={loggedIn ? "/products" : "/login"}
        className="mt-8 bg-primary hover:bg-primary-dark text-dark font-semibold px-6 py-3 rounded-lg transition"
      >
        {loggedIn ? "Back to Products" : "Go to Login"}
      </Link>
    </div>
  );
}

export default NotFound;