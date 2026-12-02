import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ClipboardList,
  DollarSign,
  Package,
  Star,
  Users as UsersIcon,
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useUsers } from "../context/UserContext";
import { useOrders } from "../context/OrdersContext";
import { getStatusStyle, getTracking } from "../utils/tracking";

// Colors for the donut slices (they work in both light and dark mode)
const COLORS = ["#ffc20e", "#3b82f6", "#10b981", "#f43f5e", "#8b5cf6", "#f97316"];

// Axis text style. The CSS variables change in dark mode, so the charts follow
const axisTick = { fill: "var(--color-muted)", fontSize: 12 };

const money = (n) => `$${Number(n).toFixed(2)}`;

const formatDay = (day) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

// ---------- Small building blocks ----------

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-white rounded-xl border border-line p-5 flex items-center gap-4">
      <div className="p-3 rounded-lg bg-primary/20 text-dark dark:text-primary">
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold truncate">{value}</p>
      </div>
    </div>
  );
}

// A white card with a title and a fixed-height area for the chart
function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-xl border border-line p-5">
      <h2 className="font-semibold">{title}</h2>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      {/* ResponsiveContainer needs a parent with a real height */}
      <div className="mt-4 h-72">{children}</div>
    </div>
  );
}

function EmptyChart({ text }) {
  return (
    <div className="h-full flex items-center justify-center text-sm text-muted">
      {text}
    </div>
  );
}

// Our own tooltip, styled with Tailwind so it follows dark mode too
function ChartTooltip({ active, payload, label, format = (v) => v }) {
  if (!active || !payload?.length) return null;
  const first = payload[0];

  return (
    <div className="bg-white border border-line rounded-lg px-3 py-2 text-sm shadow-lg">
      {/* Bar charts have a label (the category). Pie slices use their own name */}
      <p className="font-medium capitalize">{label ?? first.name}</p>
      <p className="text-muted">
        {label !== undefined ? `${first.name}: ` : ""}
        <span className="font-semibold text-dark dark:text-white">
          {format(first.value)}
        </span>
      </p>
    </div>
  );
}

// ---------- The page ----------

function Dashboard() {
  const { products, loading } = useProducts();
  const { users } = useUsers();
  const { orders } = useOrders();

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // 1. Numbers
    // Cancelled orders do not count as spending
  const paidOrders = orders.filter((o) => o.status !== "Cancelled");
  const totalSpent = paidOrders.reduce((sum, o) => sum + o.total, 0);

  // 2. Per category: how many products and the average price
  const categories = [...new Set(products.map((p) => p.category))];
  const byCategory = categories.map((category) => {
    const items = products.filter((p) => p.category === category);
    const sum = items.reduce((total, p) => total + Number(p.price), 0);

    return {
      category,
      count: items.length,
      avgPrice: Number((sum / items.length).toFixed(2)),
    };
  });

  // 3. My spending per day (the last 10 days that have orders)
    const perDay = paidOrders.reduce((acc, order) => {
    const day = new Date(order.date).toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
    acc[day] = (acc[day] ?? 0) + order.total;
    return acc;
  }, {});

  const spendingByDay = Object.entries(perDay)
    .sort(([a], [b]) => a.localeCompare(b)) // oldest first
    .slice(-10)
    .map(([day, total]) => ({
      label: formatDay(day),
      total: Number(total.toFixed(2)),
    }));

  // 4. Top rated products (best rating first, more ratings win a tie)
  const topRated = [...products]
    .sort(
      (a, b) =>
        (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0) ||
        (b.rating?.count ?? 0) - (a.rating?.count ?? 0)
    )
    .slice(0, 5);

  // 5. Recent orders (orders are already stored newest first)
  const recentOrders = orders.slice(0, 5);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted text-sm">A quick look at your shop</p>
      </div>

      {/* Number cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Products" value={products.length} />
        <StatCard icon={UsersIcon} label="Users" value={users.length} />
        <StatCard icon={ClipboardList} label="My orders" value={orders.length} />
        <StatCard icon={DollarSign} label="Total spent" value={money(totalSpent)} />
      </div>

      {/* Charts: category */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <ChartCard title="Average price by category" subtitle="In US dollars">
          {byCategory.length === 0 ? (
            <EmptyChart text="No products yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byCategory}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <CartesianGrid
                  stroke="var(--color-line)"
                  strokeDasharray="3 3"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `$${v}`}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={120}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--color-page)" }}
                  content={<ChartTooltip format={money} />}
                />
                <Bar
                  dataKey="avgPrice"
                  name="Average price"
                  fill="#ffc20e"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Products by category" subtitle="How many products each category has">
          {byCategory.length === 0 ? (
            <EmptyChart text="No products yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byCategory}
                  dataKey="count"
                  nameKey="category"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >
                  {byCategory.map((entry, index) => (
                    <Cell
                      key={entry.category}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  iconType="circle"
                  formatter={(value) => (
                    <span
                      className="text-sm capitalize"
                      style={{ color: "var(--color-muted)" }}
                    >
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Chart: my spending */}
      <div className="mt-6">
        <ChartCard title="My spending by day" subtitle="From your orders (last 10 days with orders)">
          {spendingByDay.length === 0 ? (
            <EmptyChart text="No orders yet. Place an order to see your spending here." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendingByDay} margin={{ left: 0, right: 8 }}>
                <CartesianGrid
                  stroke="var(--color-line)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={56}
                  tickFormatter={(v) => `$${v}`}
                  tick={axisTick}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--color-page)" }}
                  content={<ChartTooltip format={money} />}
                />
                <Bar
                  dataKey="total"
                  name="Spent"
                  fill="#ffc20e"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Lists */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        {/* Top rated */}
        <div className="bg-white rounded-xl border border-line overflow-hidden">
          <div className="px-5 py-4 bg-page border-b border-line">
            <h2 className="font-semibold">Top rated products</h2>
          </div>

          {topRated.length === 0 ? (
            <p className="p-5 text-sm text-muted">No products yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {topRated.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-page transition"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-12 h-12 object-contain bg-photo rounded-lg p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">
                      {product.title}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted">
                      <Star size={12} className="fill-primary text-primary" />
                      {product.rating?.rate ?? 0} ({product.rating?.count ?? 0})
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{money(product.price)}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent orders */}
        <div className="bg-white rounded-xl border border-line overflow-hidden">
          <div className="px-5 py-4 bg-page border-b border-line flex items-center justify-between">
            <h2 className="font-semibold">Recent orders</h2>
            <Link to="/orders" className="text-sm text-primary-dark hover:underline">
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="p-5 text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {recentOrders.map((order) => {
                const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

                return (
                  <div key={order.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Order #{order.id}</p>
                      <p className="text-xs text-muted">
                        {new Date(order.date).toLocaleDateString("en-US", {
                          dateStyle: "medium",
                        })}{" "}
                        · {itemCount} items
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusStyle(getTracking(order).statusKey)}`}
                    >
                      {getTracking(order).statusLabel}
                    </span>
                    <p className="w-20 text-right text-sm font-semibold">
                      {money(order.total)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;