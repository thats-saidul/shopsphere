import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, Menu, LogOut } from "lucide-react";
import { getUserId, removeToken } from "../utils/auth";
import { useUsers } from "../context/UserContext";
import ConfirmModal from "./ConfirmModal";
import toast from "react-hot-toast";

function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { users } = useUsers();
  const [showLogout, setShowLogout] = useState(false);

  // Search bar shudhu /products page e dekhabo
  const isProductsPage = pathname === "/products";
  const search = searchParams.get("search") || "";

  // Token theke pawa id diye users list e login kora user ke khuji
  const currentUser = users.find((u) => String(u.id) === String(getUserId()));
  const fullName = currentUser
    ? `${currentUser.name?.firstname} ${currentUser.name?.lastname}`
    : "User";

  const handleSearch = (e) => {
    const value = e.target.value;

    // Purono params (category, sort) copy kore shudhu search bodlai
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
    toast.success("Logout Successful"); // ← notun
  };

  return (
    <>
      <header className="sticky top-0 z-20 h-16 bg-white border-b border-line flex items-center gap-3 px-4 md:px-6">
        {/* Mobile menu button */}
        <button onClick={onMenuClick} className="md:hidden text-dark">
          <Menu size={24} />
        </button>

        {/* Search bar: shudhu products page e */}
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

        {/* Dane: user er naam + Logout */}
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

      {/* Logout confirm */}
      <ConfirmModal
        open={showLogout}
        danger={false}
        title="Logout korbe?"
        message="Abar dhukte hole username ar password lagbe."
        confirmLabel="Logout"
        onConfirm={handleLogout}
        onCancel={() => setShowLogout(false)}
      />
    </>
  );
}

export default Topbar;