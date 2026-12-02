import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Boxes,
  DollarSign,
  Minus,
  PackageX,
  Plus,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import { useProducts } from "../../context/ProductContext";
import {
  FilterTabs,
  money,
  SearchInput,
  StatCard,
} from "../../components/admin/AdminUI";
import {
  getStock,
  getStockStatus,
  LOW_STOCK_LIMIT,
} from "../../utils/inventory";

const RESTOCK_AMOUNT = 20;

function AdminInventory() {
  const { products, loading, setStock } = useProducts();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("stock-asc");
  const [drafts, setDrafts] = useState({}); // numbers being typed: { productId: "12" }

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  const rows = products.map((p) => {
    const stock = getStock(p);
    return { product: p, stock, status: getStockStatus(stock) };
  });

  // Summary numbers
  const totalUnits = rows.reduce((sum, r) => sum + r.stock, 0);
  const stockValue = rows.reduce(
    (sum, r) => sum + r.stock * Number(r.product.price),
    0
  );
  const lowCount = rows.filter((r) => r.status.key === "low").length;
  const outCount = rows.filter((r) => r.status.key === "out").length;

  const term = search.trim().toLowerCase();
  const visible = rows
    .filter(
      (r) =>
        (filter === "all" || r.status.key === filter) &&
        (!term ||
          r.product.title.toLowerCase().includes(term) ||
          r.product.category.toLowerCase().includes(term))
    )
    .sort((a, b) =>
      sort === "stock-asc"
        ? a.stock - b.stock
        : sort === "stock-desc"
          ? b.stock - a.stock
          : a.product.title.localeCompare(b.product.title)
    );

  // Saves the typed number (on Enter or when the input loses focus)
  const saveDraft = (id) => {
    if (drafts[id] === undefined) return;
    setStock(id, drafts[id]);
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const restock = (product, stock) => {
    setStock(product.id, stock + RESTOCK_AMOUNT);
    toast.success(`+${RESTOCK_AMOUNT} added to stock`);
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Boxes}
          label="Units in stock"
          value={totalUnits}
          tone="blue"
        />
        <StatCard
          icon={DollarSign}
          label="Stock value"
          value={money(stockValue)}
          hint="At normal price"
          tone="green"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low stock"
          value={lowCount}
          hint={`${LOW_STOCK_LIMIT} or fewer left`}
          tone="orange"
        />
        <StatCard
          icon={PackageX}
          label="Out of stock"
          value={outCount}
          tone="red"
        />
      </div>

      {/* Alert */}
      {lowCount + outCount > 0 && (
        <div className="flex items-start gap-3 bg-danger/10 border border-danger/30 text-danger rounded-xl px-5 py-4 text-sm">
          <AlertTriangle size={20} className="shrink-0" />
          <p>
            <span className="font-semibold">
              {lowCount + outCount} products need restocking:
            </span>{" "}
            {outCount} out of stock, {lowCount} running low ({LOW_STOCK_LIMIT}{" "}
            or fewer left).
          </p>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: rows.length },
            {
              value: "in",
              label: "In stock",
              count: rows.length - lowCount - outCount,
            },
            { value: "low", label: "Low stock", count: lowCount },
            { value: "out", label: "Out of stock", count: outCount },
          ]}
        />
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search products"
            icon={Search}
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-line rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-primary"
          >
            <option value="stock-asc">Stock: Low to High</option>
            <option value="stock-desc">Stock: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-xl border border-line p-10 text-center text-muted">
          No products found.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-line overflow-x-auto">
          <table className="w-full min-w-200 text-left text-sm">
            <thead className="bg-page text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ product, stock, status }) => (
                <tr key={product.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <Link
                      to={`/products/${product.id}`}
                      className="flex items-center gap-3 min-w-0 hover:text-primary-dark"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-10 h-10 object-contain bg-photo rounded-lg p-1 shrink-0"
                      />
                      <span className="font-medium line-clamp-1">
                        {product.title}
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 capitalize text-muted">
                    {product.category}
                  </td>
                  <td className="px-4 py-3">{money(product.price)}</td>

                  {/* − [ 12 ] + */}
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center border border-line rounded-lg">
                      <button
                        onClick={() => setStock(product.id, stock - 1)}
                        disabled={stock === 0}
                        className="p-2 hover:bg-page rounded-l-lg disabled:opacity-40"
                        aria-label="Remove one"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={drafts[product.id] ?? stock}
                        onChange={(e) =>
                          setDrafts({ ...drafts, [product.id]: e.target.value })
                        }
                        onBlur={() => saveDraft(product.id)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && e.currentTarget.blur()
                        }
                        className="w-14 text-center font-medium bg-transparent outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        aria-label={`Stock of ${product.title}`}
                      />
                      <button
                        onClick={() => setStock(product.id, stock + 1)}
                        className="p-2 hover:bg-page rounded-r-lg"
                        aria-label="Add one"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${status.style}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => restock(product, stock)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                        status.key === "in"
                          ? "border border-line hover:border-dark"
                          : "bg-primary hover:bg-primary-dark text-dark"
                      }`}
                    >
                      Restock +{RESTOCK_AMOUNT}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminInventory;