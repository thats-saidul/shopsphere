import { Link, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Heart,
  ClipboardList,
  Users,
  ShoppingBag,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductContext";
import { useTheme } from "../context/ThemeContext";

// Links shown in the sidebar
const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: Package },
  { to: "/cart", label: "Cart", icon: ShoppingCart },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/users", label: "Users", icon: Users },
];

function Sidebar({ open, onClose }) {
  const { cart } = useCart();
  const { products } = useProducts();
  const { theme, toggleTheme } = useTheme(); 

  // Total items in the cart (with quantity). Items whose product was deleted are ignored
  const cartCount = cart.items
    .filter((i) => products.some((p) => p.id === i.productId))
    .reduce((sum, i) => sum + i.quantity, 0);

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
        <nav className="flex-1 p-4 space-y-2">
          {links.map(({ to, label, icon: Icon }) => (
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

                  {/* Badge only on the Cart link, only when it has items */}
                  {to === "/cart" && cartCount > 0 && (
                    <span
                      className={`ml-auto min-w-6 text-center text-xs font-bold px-1.5 py-0.5 rounded-full ${
                        isActive ? "bg-dark text-white" : "bg-primary text-dark"
                      }`}
                    >
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;