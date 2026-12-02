import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, Search, Sparkles, Trash2, Truck, X } from "lucide-react";
import { useOrders } from "../../context/OrdersContext";
import { useUsers } from "../../context/UserContext";
import { useProducts } from "../../context/ProductContext";
import TrackOrderModal from "../../components/TrackOrderModal";
import Pagination from "../../components/Pagination";
import useNow from "../../hooks/useNow";
import { FilterTabs, money, SearchInput } from "../../components/admin/AdminUI";
import {
  getStatusStyle,
  getTracking,
  TRACKING_STEPS,
} from "../../utils/tracking";

const PAGE_SIZE = 10;

const paymentLabels = { cod: "Cash on Delivery", online: "Online" };

// Options of the status dropdown
const statusOptions = [
  { value: "auto", label: "Auto (follow timeline)" },
  ...TRACKING_STEPS.map((s) => ({ value: s.key, label: s.label })),
  { value: "cancelled", label: "Cancelled" },
];

// Downloads the orders as a .csv file (opens in Excel / Google Sheets)
const exportCsv = (rows) => {
  const header = [
    "Order",
    "Date",
    "Customer",
    "City",
    "Items",
    "Total",
    "Payment",
    "Status",
  ];
  const lines = rows.map(({ order, t }) =>
    [
      order.id,
      new Date(order.date).toLocaleString("en-US"),
      order.shipping?.fullName ?? "",
      order.shipping?.city ?? "",
      order.items.reduce((sum, i) => sum + i.quantity, 0),
      order.total.toFixed(2),
      paymentLabels[order.payment] ?? order.payment,
      t.statusLabel,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );

  const blob = new Blob([[header.join(","), ...lines].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

function AdminOrders() {
  const {
    allOrders,
    updateOrderStatus,
    cancelOrder,
    addDemoOrders,
    removeDemoOrders,
  } = useOrders();
  const { users } = useUsers();
  const { products } = useProducts();
  const now = useNow(30000); // statuses move on their own
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [trackingId, setTrackingId] = useState(null);

  // ?customer=3 → only that customer's orders (opened from the Customers tab)
  const customerId = searchParams.get("customer");
  const customer = users.find((u) => String(u.id) === customerId);

  const rows = [...allOrders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((order) => ({ order, t: getTracking(order, now) }));

  const term = search.trim().toLowerCase();
  const filtered = rows.filter(
    ({ order, t }) =>
      (!customerId || String(order.userId) === customerId) &&
      (status === "all" || t.statusKey === status) &&
      (!term ||
        String(order.id).includes(term) ||
        order.shipping?.fullName?.toLowerCase().includes(term) ||
        order.shipping?.city?.toLowerCase().includes(term))
  );

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Status filter pills with counts
  const countOf = (key) => rows.filter(({ t }) => t.statusKey === key).length;
  const filterOptions = [
    { value: "all", label: "All", count: rows.length },
    ...TRACKING_STEPS.map((s) => ({
      value: s.key,
      label: s.label,
      count: countOf(s.key),
    })),
    { value: "cancelled", label: "Cancelled", count: countOf("cancelled") },
  ];

  const hasDemo = allOrders.some((o) => o.demo);
  const trackingOrder = allOrders.find((o) => o.id === trackingId) ?? null;

  // Any filter change → back to page 1
  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <SearchInput
          value={search}
          onChange={changeFilter(setSearch)}
          placeholder="Search order #, customer or city"
          icon={Search}
        />

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportCsv(filtered)}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 border border-line bg-white hover:border-dark px-3 py-2 rounded-lg text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download size={16} />
            Export CSV
          </button>
          <button
            onClick={() => addDemoOrders(users, products)}
            className="flex items-center gap-2 border border-line bg-white hover:border-dark px-3 py-2 rounded-lg text-sm font-medium transition"
          >
            <Sparkles size={16} />
            Add demo orders
          </button>
          {hasDemo && (
            <button
              onClick={removeDemoOrders}
              className="flex items-center gap-2 border border-danger text-danger hover:bg-danger hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition"
            >
              <Trash2 size={16} />
              Remove demo
            </button>
          )}
        </div>
      </div>

      <div className="mb-4">
        <FilterTabs
          options={filterOptions}
          value={status}
          onChange={changeFilter(setStatus)}
        />
      </div>

      {/* Customer filter chip */}
      {customerId && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span className="text-muted">Orders of</span>
          <span className="inline-flex items-center gap-1.5 bg-primary/20 text-dark dark:text-primary font-medium px-3 py-1 rounded-full capitalize">
            {customer
              ? `${customer.name?.firstname} ${customer.name?.lastname}`
              : `Customer #${customerId}`}
            <button
              onClick={() => setSearchParams({})}
              aria-label="Show all customers"
              className="hover:opacity-70"
            >
              <X size={14} />
            </button>
          </span>
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-line p-10 text-center text-muted">
          No orders found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-line overflow-x-auto">
          <table className="w-full min-w-225 text-left text-sm">
            <thead className="bg-page text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visible.map(({ order, t }) => {
                const itemCount = order.items.reduce(
                  (sum, i) => sum + i.quantity,
                  0
                );
                const selectValue = t.isCancelled
                  ? "cancelled"
                  : (order.adminStatus ?? "auto");

                return (
                  <tr
                    key={order.id}
                    className="border-t border-line align-middle"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold">
                        #{order.id}
                        {order.demo && (
                          <span className="ml-2 text-[10px] uppercase font-bold text-muted border border-line rounded px-1.5 py-0.5">
                            Demo
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted">
                        {new Date(order.date).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium capitalize">
                        {order.shipping?.fullName || "Customer"}
                      </p>
                      <p className="text-xs text-muted capitalize">
                        {order.shipping?.city}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        {order.items.slice(0, 3).map((item) => (
                          <img
                            key={item.productId}
                            src={item.image}
                            alt={item.title}
                            title={item.title}
                            className="-ml-2 first:ml-0 w-8 h-8 rounded-full bg-photo p-1 object-contain ring-2 ring-line"
                          />
                        ))}
                        <span className="ml-2 text-xs text-muted">
                          {itemCount} pcs
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-semibold">{money(order.total)}</p>
                      {order.coupon && (
                        <p className="text-xs text-success">
                          {order.coupon.code}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-muted">
                      {paymentLabels[order.payment] ?? order.payment}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1.5">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusStyle(t.statusKey)}`}
                        >
                          {t.statusLabel}
                          {t.isManual && " · set by admin"}
                        </span>
                        <select
                          value={selectValue}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value)
                          }
                          className="border border-line rounded-lg px-2 py-1 text-xs bg-white outline-none focus:border-primary"
                          aria-label={`Change status of order ${order.id}`}
                        >
                          {statusOptions.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setTrackingId(order.id)}
                        className="inline-flex items-center gap-1.5 border border-line hover:border-dark px-3 py-1.5 rounded-lg text-sm font-medium transition"
                      >
                        <Truck size={15} />
                        Track
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      <TrackOrderModal
        order={trackingOrder}
        onClose={() => setTrackingId(null)}
        onCancelOrder={cancelOrder}
      />
    </div>
  );
}

export default AdminOrders;