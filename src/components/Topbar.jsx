import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, Menu, LogOut } from "lucide-react";
import { removeToken } from "../utils/auth";

function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search bar shudhu /products page e dekhabo
  const isProductsPage = pathname === "/products";

  // URL e ?search=... thakle seta input e dekhabe
  const search = searchParams.get("search") || "";

  const handleSearch = (e) => {
    const value = e.target.value;
    // Text thakle ?search=text, faka hole URL theke search muche dao
    setSearchParams(value ? { search: value } : {}, { replace: true });
  };

  const handleLogout = () => {
    removeToken();
    navigate("/login");
  };

  return (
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

      {/* Logout: ml-auto dewar karone shob somoy dane thakbe */}
      <button
        onClick={handleLogout}
        className="ml-auto flex items-center gap-2 bg-dark hover:bg-dark-soft text-white font-medium px-4 py-2 rounded-lg transition"
      >
        <LogOut size={18} />
        <span className="hidden sm:inline">Logout</span>
      </button>
    </header>
  );
}

export default Topbar;