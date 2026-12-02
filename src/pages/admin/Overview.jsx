import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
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
  AlertTriangle,
  ClipboardList,
  DollarSign,
  Package,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  Users as UsersIcon,
} from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { useUsers } from "../../context/UserContext";
import { useOrders } from "../../context/OrdersContext";
import {
  axisTick,
  ChartCard,
  ChartTooltip,
  COLORS,
  EmptyChart,
  money,
  Panel,
  StatCard,
} from "../../components/admin/AdminUI";
import {
  getGrowth,
  getSalesSeries,
  isPaid,
  RANGE_OPTIONS,
} from "../../utils/analytics";
import {
  getStatusStyle,
  getTracking,
  TRACKING_STEPS,
} from "../../utils/tracking";
import {
  getStock,
  getStockStatus,
  LOW_STOCK_LIMIT,
} from "../../utils/inventory";

// One color per order status (for the donut chart)
const STATUS_COLORS = {
  placed: "#3b82f6",
  confirmed: "#60a5fa",
  packed: "#8b5cf6",
  shipped: "#ffc20e",
  out: "#f97316",
  delivered: "#2e9e5b",
  cancelled: "#e53935",
};

function Overview() {
  const { products, loading } = useProducts();
  const { users } = useUsers();
  const { allOrders, addDemoOrders } = useOrders();
  const [range, setRange] = useState("daily");

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  // ---------- 1. Overview numbers ----------
  const paidOrders = allOrders.filter(isPaid);
  const totalSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrder = paidOrders.length ? totalSales / paidOrders.length : 0;

  const withTracking = allOrders.map((o) => ({ order: o, t: getTracking(o) }));
  const inProgress = withTracking.filter(
    ({ t }) => !t.isCancelled && !t.isDelivered
  ).length;

  const blockedUsers = users.filter((u) => u.blocked).length;

  const stockList = products.map((p) => ({ ...p, stock: getStock(p) }));
  const lowStock = stockList
    .filter((p) => p.stock <= LOW_STOCK_LIMIT)
    .sort((a, b) => a.stock - b.stock);

  // ---------- 2. Sales analytics ----------
  const series = getSalesSeries(allOrders, range);
  const growth = getGrowth(series);
  const periodSales = series.reduce((sum, s) => sum + s.sales, 0);
  const periodOrders = series.reduce((sum, s) => sum + s.orders, 0);
  const rangeInfo = RANGE_OPTIONS.find((r) => r.value === range);

  // ---------- 3. Orders by status (donut) ----------
  const statusKeys = [...TRACKING_STEPS.map((s) => s.key), "cancelled"];
  const byStatus = statusKeys
    .map((key) => {
      const list = withTracking.filter(({ t }) => t.statusKey === key);
      return {
        key,
        name: list[0]?.t.statusLabel ?? key,
        value: list.length,
      };
    })
    .filter((s) => s.value > 0);

  // ---------- 4. Categories ----------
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

  // ---------- 5. Lists ----------
  const topRated = [...products]
    .sort(
      (a, b) =>
        (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0) ||
        (b.rating?.count ?? 0) - (a.rating?.count ?? 0)
    )
    .slice(0, 5);

  const recentOrders = [...withTracking]
    .sort((a, b) => new Date(b.order.date) - new Date(a.order.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* No orders yet → offer demo data, so the charts are not empty */}
      {allOrders.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-primary/10 border border-primary/40 rounded-xl px-5 py-4">
          <div className="flex items-center gap-3">
            <Sparkles size={20} className="text-primary-dark shrink-0" />
            <p className="text-sm">
              <span className="font-semibold">No orders yet.</span> Add some
              demo orders to see the charts in action.
            </p>
          </div>
          <button
            onClick={() => addDemoOrders(users, products)}
            className="bg-primary hover:bg-primary-dark text-dark font-semibold text-sm px-4 py-2 rounded-lg transition"
          >
            Add demo orders
          </button>
        </div>
      )}

      {/* ---------- Overview cards ---------- */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={DollarSign}
          label="Total sales"
          value={money(totalSales)}
          hint={`Avg. order ${money(avgOrder)}`}
          tone="green"
        />
        <StatCard
          icon={ClipboardList}
          label="Total orders"
          value={allOrders.length}
          hint={`${inProgress} in progress`}
          tone="blue"
        />
        <StatCard
          icon={UsersIcon}
          label="Total users"
          value={users.length}
          hint={blockedUsers ? `${blockedUsers} blocked` : "All active"}
          tone="violet"
        />
        <StatCard
          icon={Package}
          label="Total products"
          value={products.length}
          hint={`${lowStock.length} low on stock`}
          tone="primary"
        />
      </div>

      {/* ---------- Sales analytics ---------- */}
      <ChartCard
        title="Sales analytics"
        subtitle={`${rangeInfo.hint}: ${money(periodSales)} from ${periodOrders} orders`}
        action={
          <div className="flex flex-wrap items-center gap-3">
            {/* Growth vs the period before */}
            <span
              className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                growth >= 0
                  ? "bg-success/15 text-success"
                  : "bg-danger/15 text-danger"
              }`}
              title="This period compared with the one before"
            >
              {growth >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {growth >= 0 ? "+" : ""}
              {growth}%
            </span>

            {/* Daily / Weekly / Monthly */}
            <div className="flex bg-page rounded-lg p-1">
              {RANGE_OPTIONS.map((r) => (
                <button
                  key={r.value}
                  onClick={() => setRange(r.value)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition ${
                    range === r.value
                      ? "bg-white shadow text-dark dark:text-white"
                      : "text-muted hover:text-dark dark:hover:text-white"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        {periodOrders === 0 ? (
          <EmptyChart text="No sales in this period yet." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ left: 0, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffc20e" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#ffc20e" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                interval="preserveStartEnd"
              />
              <YAxis
                width={64}
                tickFormatter={(v) => `$${v}`}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip format={money} />} />
              <Area
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke="#e6a800"
                strokeWidth={2.5}
                fill="url(#salesFill)"
                activeDot={{ r: 5 }}
              />
              {/* Invisible line: only adds "Orders" to the tooltip */}
              <Area
                type="monotone"
                dataKey="orders"
                name="Orders"
                stroke="transparent"
                fill="transparent"
                activeDot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      {/* ---------- Status + categories ---------- */}
      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard
          title="Orders by status"
          subtitle="Where every order is right now"
        >
          {byStatus.length === 0 ? (
            <EmptyChart text="No orders yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                >
                  {byStatus.map((s) => (
                    <Cell key={s.key} fill={STATUS_COLORS[s.key]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  iconType="circle"
                  formatter={(value) => (
                    <span
                      className="text-sm"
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
                  radius={[0, 6, 6, 0]}
                  maxBarSize={36}
                >
                  {byCategory.map((c, i) => (
                    <Cell key={c.category} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* ---------- Lists ---------- */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Low stock alert */}
        <Panel
          title={
            <span className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-danger" />
              Low stock alert
            </span>
          }
          action={
            <Link
              to="/dashboard/inventory"
              className="text-sm text-primary-dark hover:underline"
            >
              Manage
            </Link>
          }
        >
          {lowStock.length === 0 ? (
            <p className="p-5 text-sm text-muted">
              All products have enough stock. 🎉
            </p>
          ) : (
            <div className="divide-y divide-line max-h-80 overflow-y-auto">
              {lowStock.map((p) => {
                const status = getStockStatus(p.stock);
                return (
                  <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-10 h-10 object-contain bg-photo rounded-lg p-1"
                    />
                    <p className="flex-1 min-w-0 text-sm font-medium line-clamp-1">
                      {p.title}
                    </p>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${status.style}`}
                    >
                      {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        {/* Recent orders */}
        <Panel
          title="Recent orders"
          action={
            <Link
              to="/dashboard/orders"
              className="text-sm text-primary-dark hover:underline"
            >
              View all
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <p className="p-5 text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {recentOrders.map(({ order, t }) => (
                <div
                  key={order.id}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      #{order.id} · {order.shipping?.fullName || "Customer"}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(order.date).toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${getStatusStyle(t.statusKey)}`}
                  >
                    {t.statusLabel}
                  </span>
                  <p className="w-20 text-right text-sm font-semibold">
                    {money(order.total)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>

        {/* Top rated */}
        <Panel
          title="Top rated products"
          className="lg:col-span-2 xl:col-span-1"
        >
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
                    className="w-10 h-10 object-contain bg-photo rounded-lg p-1"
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
                  <p className="text-sm font-semibold">
                    {money(product.price)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

export default Overview;