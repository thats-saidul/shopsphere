import { Link, useLocation } from "react-router-dom";
import { Menu, ShieldCheck } from "lucide-react";
import { getUserId, isAdmin } from "../utils/auth";
import { useUsers } from "../context/UserContext";
import SearchBox from "./SearchBox";
import Avatar from "./Avatar";
import AboutMenu from "./AboutMenu";
import NotificationBell from "./NotificationBell";

function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const { users } = useUsers();
  const admin = isAdmin();

  // The search bar is only shown on the /products page
  const isProductsPage = pathname === "/products";

  // Find the logged-in user in the users list using the id from the token
  const currentUser = users.find((u) => String(u.id) === String(getUserId()));
  const fullName = currentUser
    ? `${currentUser.name?.firstname} ${currentUser.name?.lastname}`
    : "User";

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

        {/* Right side: About menu + notifications + profile link (Logout is in the sidebar) */}
        <div className="ml-auto flex items-center gap-3 md:gap-4">
          {/* "About ShopSphere": opens on mouse over */}
          <AboutMenu />

          {/* Bell: order updates and deals */}
          <NotificationBell />

          {/* Avatar + name: opens the profile page */}
          <Link
            to="/profile"
            title="My profile"
            className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-page transition"
          >
            <Avatar user={currentUser} />
            <div className="hidden md:block leading-tight">
              <p className="text-sm font-medium capitalize">{fullName}</p>
              {/* Role under the name (instead of the username) */}
              {admin ? (
                <p className="flex items-center gap-1 text-xs font-semibold text-primary-dark">
                  <ShieldCheck size={12} />
                  Admin
                </p>
              ) : (
                <p className="text-xs text-muted">User</p>
              )}
            </div>
          </Link>
        </div>
      </header>
    </>
  );
}

export default Topbar;