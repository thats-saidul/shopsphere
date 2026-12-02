import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  History,
  ShoppingCart,
  Heart,
  ClipboardList,
  Users,
  ShoppingBag,
  Sun,
  Moon,
  X,
  LogOut,
} from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductContext";
import { useTheme } from "../context/ThemeContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import { isAdmin, removeToken } from "../utils/auth";
import ConfirmModal from "./ConfirmModal";

// Links shown in the sidebar. adminOnly: hidden for customers
const links = [
  {
    to: "/dashboard",
    label: "Admin Dashboard",
    icon: LayoutDashboard,
    adminOnly: true,
  },
  { to: "/products", label: "Products", icon: Package },
  { to: "/recently-viewed", label: "Recently Viewed", icon: History },
  { to: "/cart", label: "Cart", icon: ShoppingCart },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/users", label: "Users", icon: Users, adminOnly: true },
];

function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { cart } = useCart();
  const { products } = useProducts();
  const { theme, toggleTheme } = useTheme();
  const { viewed } = useRecentlyViewed();
  const admin = isAdmin();
  const [showLogout, setShowLogout] = useState(false);

  // Total items in the cart (with quantity). Items whose product was deleted are ignored
  const cartCount = cart.items
    .filter((i) => products.some((p) => p.id === i.productId))
    .reduce((sum, i) => sum + i.quantity, 0);

  // Recently viewed products that still exist
  const viewedCount = viewed.filter((v) =>
    products.some((p) => p.id === v.id)
  ).length;

  // Number badge for some links (0 = no badge)
  const badges = { "/cart": cartCount, "/recently-viewed": viewedCount };

  // Customers don't see the admin links
  const visibleLinks = links.filter((link) => admin || !link.adminOnly);

  const handleLogout = () => {
    removeToken();
    setShowLogout(false);
    onClose();
    navigate("/login");
    toast.success("Logged out successfully");
  };

  return (
    <>
      {/* Dark backdrop behind the sidebar on mobile */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 bg-dark text-white flex flex-col transition-transform duration-200
        ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
          <Link to="/products" onClick={onClose} className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <ShoppingBag size={20} className="text-dark" />
            </div>
            <span className="text-lg font-bold">ShopSphere</span>
          </Link>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="p-2 rounded-lg text-white/70 hover:bg-dark-soft hover:text-white transition"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={onClose} className="md:hidden p-2 text-white/70">
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
                  isActive
                    ? "bg-primary text-dark"
                    : "text-white/70 hover:bg-dark-soft hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} />
                  {label}

                  {/* Number badge (Cart, Recently Viewed), only when > 0 */}
                  {badges[to] > 0 && (
                    <span
                      className={`ml-auto min-w-6 text-center text-xs font-bold px-1.5 py-0.5 rounded-full ${
                        isActive ? "bg-dark text-white" : "bg-primary text-dark"
                      }`}
                    >
                      {badges[to] > 99 ? "99+" : badges[to]}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout: always at the bottom of the sidebar */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => setShowLogout(true)}
            className="w-full flex items-center justify-center gap-2 bg-dark hover:bg-dark-soft text-white font-medium px-4 py-2 rounded-lg transition"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Logout confirmation (outside the sidebar, so it covers the whole screen) */}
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

export default Sidebar;