import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, Menu, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { getUserId, removeToken } from "../utils/auth";
import { useUsers } from "../context/UserContext";
import ConfirmModal from "./ConfirmModal";

function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { users } = useUsers();
  const [showLogout, setShowLogout] = useState(false);

  // The search bar is only shown on the /products page
  const isProductsPage = pathname === "/products";
  const search = searchParams.get("search") || "";

  // Find the logged-in user in the users list using the id from the token
  const currentUser = users.find((u) => String(u.id) === String(getUserId()));
  const fullName = currentUser
    ? `${currentUser.name?.firstname} ${currentUser.name?.lastname}`
    : "User";

  const handleSearch = (e) => {
    const value = e.target.value;

    // Copy the existing params (category, sort) and only change search
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    setSearchParams(params, { replace: true });
  };

  const handleLogout = () => {
    removeToken();
    navigate("/login");
    toast.success("Logged out successfully");
  };

  return (
    <>
      <header className="sticky top-0 z-20 h-16 bg-white border-b border-line flex items-center gap-3 px-4 md:px-6">
        {/* Mobile menu button */}
        <button onClick={onMenuClick} className="md:hidden text-dark">
          <Menu size={24} />
        </button>

        {/* Search bar: only on the products page */}
        {isProductsPage && (
          <div className="flex-1 max-w-xl flex items-center gap-2 bg-page rounded-lg px-3 focus-within:ring-2 focus-within:ring-primary">
            <Search size={18} className="text-muted" />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search products..."
              className="w-full py-2.5 bg-transparent outline-none"
            />
          </div>
        )}

        {/* Right side: user name + logout */}
        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-primary text-dark font-bold flex items-center justify-center uppercase">
              {currentUser?.name?.firstname?.[0] ?? "U"}
            </div>
            <div className="hidden md:block leading-tight">
              <p className="text-sm font-medium capitalize">{fullName}</p>
              {currentUser && (
                <p className="text-xs text-muted">@{currentUser.username}</p>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowLogout(true)}
            className="flex items-center gap-2 bg-dark hover:bg-dark-soft text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Logout confirmation */}
      <ConfirmModal
        open={showLogout}
        danger={false}
        title="Log out?"
        message="You will need your username and password to sign in again."
        confirmLabel="Log out"
        onConfirm={handleLogout}
        onCancel={() => setShowLogout(false)}
      />
    </>
  );
}

export default Topbar;