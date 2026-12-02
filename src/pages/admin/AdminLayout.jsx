import { Suspense } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  ShieldCheck,
  Tags,
  TicketPercent,
  Users,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { getStock, LOW_STOCK_LIMIT } from "../../utils/inventory";

// Tabs of the Admin Dashboard. "end" = only active on exactly /dashboard
const tabs = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/orders", label: "Orders", icon: ClipboardList },
  { to: "/dashboard/inventory", label: "Inventory", icon: Boxes },
  { to: "/dashboard/customers", label: "Customers", icon: Users },
  { to: "/dashboard/categories", label: "Categories", icon: Tags },
  { to: "/dashboard/coupons", label: "Coupons", icon: TicketPercent },
];

function AdminLayout() {
  const { products } = useProducts();

  // Red number on the Inventory tab
  const lowStockCount = products.filter(
    (p) => getStock(p) <= LOW_STOCK_LIMIT
  ).length;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2.5 rounded-xl bg-dark text-primary shrink-0">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted text-sm">
            Sales, orders, stock, customers and offers in one place
          </p>
        </div>
      </div>

      {/* Tabs (scroll sideways on small screens) */}
      <nav className="flex gap-1 overflow-x-auto border-b border-line mb-6 -mx-1 px-1">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2.5 -mb-px border-b-2 text-sm whitespace-nowrap transition ${
                isActive
                  ? "border-primary font-semibold"
                  : "border-transparent text-muted hover:text-dark dark:hover:text-white"
              }`
            }
          >
            <Icon size={16} />
            {label}
            {label === "Inventory" && lowStockCount > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-danger text-white text-xs font-bold flex items-center justify-center">
                {lowStockCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* The open tab. Its code loads the first time it is opened */}
      <Suspense
        fallback={
          <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
        }
      >
        <Outlet />
      </Suspense>
    </div>
  );
}

export default AdminLayout;