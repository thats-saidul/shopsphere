import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, LogOut, Sun, Moon } from "lucide-react";
import toast from "react-hot-toast";
import { getUserId, removeToken } from "../utils/auth";
import { useUsers } from "../context/UserContext";
import { useTheme } from "../context/ThemeContext";
import ConfirmModal from "./ConfirmModal";
import SearchBox from "./SearchBox";
import Avatar from "./Avatar";

function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { users } = useUsers();
  const { theme, toggleTheme } = useTheme();
  const [showLogout, setShowLogout] = useState(false);

  // The search bar is only shown on the /products page
  const isProductsPage = pathname === "/products";

  // Find the logged-in user in the users list using the id from the token
  const currentUser = users.find((u) => String(u.id) === String(getUserId()));
  const fullName = currentUser
    ? `${currentUser.name?.firstname} ${currentUser.name?.lastname}`
    : "User";

  const handleLogout = () => {
    removeToken();
    navigate("/login");
    toast.success("Logged out successfully");
  };

  return (
    <>
      <header className="sticky top-0 z-20 h-16 bg-white border-b border-line flex items-center gap-3 px-4 md:px-6">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="md:hidden text-dark dark:text-white"
        >
          <Menu size={24} />
        </button>

        {/* Search bar: only on the products page */}
        {isProductsPage && <SearchBox />}

        {/* Right side: theme toggle + profile link + logout */}
        <div className="ml-auto flex items-center gap-3 md:gap-4">
          <button
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="p-2 rounded-lg text-dark dark:text-white hover:bg-page transition"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Avatar + name: opens the profile page */}
          <Link
            to="/profile"
            title="My profile"
            className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-page transition"
          >
            <Avatar user={currentUser} />
            <div className="hidden md:block leading-tight">
              <p className="text-sm font-medium capitalize">{fullName}</p>
              {currentUser && (
                <p className="text-xs text-muted">@{currentUser.username}</p>
              )}
            </div>
          </Link>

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