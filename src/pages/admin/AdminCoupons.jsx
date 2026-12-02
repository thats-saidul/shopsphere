import { useState } from "react";
import {
  CalendarClock,
  DollarSign,
  Pencil,
  Plus,
  Shuffle,
  TicketPercent,
  Trash2,
  Users as UsersIcon,
  X,
  Zap,
} from "lucide-react";
import {
  cleanCode,
  describeCoupon,
  isExpired,
  useCoupons,
} from "../../context/CouponContext";
import { useOrders } from "../../context/OrdersContext";
import ConfirmModal from "../../components/ConfirmModal";
import { money, StatCard } from "../../components/admin/AdminUI";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

const emptyForm = {
  code: "",
  type: "percent",
  value: "",
  minOrder: "",
  expiresAt: "",
  description: "",
};

// "SHOP" + 4 random letters/numbers, e.g. SHOPX7K2
const randomCode = () =>
  `SHOP${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

// ---------- Create / edit form (in a modal) ----------
function CouponFormModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial ?? emptyForm);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const code = cleanCode(form.code);
    const value = Number(form.value);

    if (!/^[A-Z0-9]{3,15}$/.test(code)) {
      setError("Code: 3–15 letters or numbers, no spaces or symbols.");
      return;
    }
    if (!(value > 0)) {
      setError("The discount must be more than 0.");
      return;
    }
    if (form.type === "percent" && value > 90) {
      setError("A percent discount can be at most 90%.");
      return;
    }
    if (Number(form.minOrder) < 0) {
      setError("Minimum order cannot be negative.");
      return;
    }

    onSave({ ...form, code });
  };

  const preview = describeCoupon({
    type: form.type,
    value: Number(form.value) || 0,
    minOrder: Number(form.minOrder) || 0,
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-6 shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">
            {initial ? "Edit coupon" : "New coupon"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-page"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Code */}
        <div>
          <label className="block text-sm font-medium mb-1">Code</label>
          <div className="flex gap-2">
            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="SUMMER25"
              className={`${inputClass} uppercase font-mono`}
              maxLength={15}
              required
            />
            <button
              type="button"
              onClick={() => setForm({ ...form, code: randomCode() })}
              title="Make a random code"
              className="px-3 border border-line hover:border-dark rounded-lg transition"
            >
              <Shuffle size={16} />
            </button>
          </div>
        </div>

        {/* Type + value */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Fixed amount ($)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Discount {form.type === "percent" ? "(%)" : "($)"}
            </label>
            <input
              name="value"
              type="number"
              min="1"
              step="any"
              value={form.value}
              onChange={handleChange}
              placeholder={form.type === "percent" ? "15" : "10"}
              className={inputClass}
              required
            />
          </div>
        </div>

        {/* Min order + expiry */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">
              Min. order ($)
            </label>
            <input
              name="minOrder"
              type="number"
              min="0"
              step="any"
              value={form.minOrder}
              onChange={handleChange}
              placeholder="0"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Expires on</label>
            <input
              name="expiresAt"
              type="date"
              value={form.expiresAt}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Description{" "}
            <span className="text-muted font-normal">(optional)</span>
          </label>
          <input
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder={preview}
            className={inputClass}
            maxLength={60}
          />
          <p className="mt-1 text-xs text-muted">Empty → “{preview}”</p>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="border border-line hover:border-dark px-4 py-2 rounded-lg font-medium transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2 rounded-lg transition"
          >
            {initial ? "Save changes" : "Create coupon"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ---------- The page ----------
function AdminCoupons() {
  const { coupons, addCoupon, updateCoupon, toggleCoupon, deleteCoupon } =
    useCoupons();
  const { allOrders } = useOrders();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // coupon being edited (null = new)
  const [toDelete, setToDelete] = useState(null);

  // How many times each code was used, and how much it saved customers
  const usage = {};
  allOrders.forEach((o) => {
    if (!o.coupon || o.status === "Cancelled") return;
    const u = (usage[o.coupon.code] ??= { count: 0, saved: 0 });
    u.count += 1;
    u.saved += o.coupon.discount;
  });

  const totalUses = Object.values(usage).reduce((sum, u) => sum + u.count, 0);
  const totalSaved = Object.values(usage).reduce((sum, u) => sum + u.saved, 0);
  const liveCount = coupons.filter((c) => c.active && !isExpired(c)).length;

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setFormOpen(true);
  };

  const handleSave = (data) => {
    const ok = editing ? updateCoupon(editing.id, data) : addCoupon(data);
    if (ok) setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={TicketPercent}
          label="Coupons"
          value={coupons.length}
          tone="violet"
        />
        <StatCard
          icon={Zap}
          label="Live now"
          value={liveCount}
          hint="Active and not expired"
          tone="green"
        />
        <StatCard
          icon={UsersIcon}
          label="Times used"
          value={totalUses}
          tone="blue"
        />
        <StatCard
          icon={DollarSign}
          label="Discount given"
          value={money(totalSaved)}
          tone="primary"
        />
      </div>

      <div className="flex justify-end">
        <button
          onClick={openNew}
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2.5 rounded-lg transition"
        >
          <Plus size={18} />
          New coupon
        </button>
      </div>

      {/* Coupon tickets */}
      {coupons.length === 0 ? (
        <div className="bg-white rounded-xl border border-line p-10 text-center text-muted">
          No coupons yet. Create the first one.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {coupons.map((c) => {
            const expired = isExpired(c);
            const state = expired
              ? { label: "Expired", style: "bg-danger/15 text-danger" }
              : c.active
                ? { label: "Active", style: "bg-success/15 text-success" }
                : { label: "Off", style: "bg-line text-muted" };
            const used = usage[c.code] ?? { count: 0, saved: 0 };

            return (
              <div
                key={c.id}
                className={`relative bg-white rounded-xl border border-line overflow-hidden ${
                  !c.active || expired ? "opacity-70" : ""
                }`}
              >
                {/* Ticket top */}
                <div className="p-5 border-b-2 border-dashed border-line">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono font-bold text-lg tracking-wider border-2 border-dashed border-primary-dark rounded-lg px-3 py-1">
                      {c.code}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${state.style}`}
                    >
                      {state.label}
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold">
                    {c.type === "flat" ? `$${c.value}` : `${c.value}%`}
                    <span className="text-base font-medium text-muted">
                      {" "}
                      off
                    </span>
                  </p>
                  <p className="text-sm text-muted">{c.description}</p>
                </div>

                {/* Ticket bottom */}
                <div className="p-5 space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <p>
                      <span className="text-muted">Min. order: </span>
                      {c.minOrder ? `$${c.minOrder}` : "None"}
                    </p>
                    <p>
                      <span className="text-muted">Used: </span>
                      {used.count}×
                    </p>
                    <p className="col-span-2 flex items-center gap-1.5">
                      <CalendarClock size={14} className="text-muted" />
                      {c.expiresAt
                        ? `${expired ? "Expired" : "Expires"} ${new Date(`${c.expiresAt}T00:00:00`).toLocaleDateString("en-US", { dateStyle: "medium" })}`
                        : "Never expires"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {/* On/off switch */}
                    <button
                      onClick={() => toggleCoupon(c.id)}
                      role="switch"
                      aria-checked={c.active}
                      className="flex items-center gap-2"
                      title={c.active ? "Turn off" : "Turn on"}
                    >
                      <span
                        className={`w-10 h-6 rounded-full p-0.5 transition ${
                          c.active ? "bg-success" : "bg-line"
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                            c.active ? "translate-x-4" : ""
                          }`}
                        />
                      </span>
                      <span className="text-sm font-medium">
                        {c.active ? "On" : "Off"}
                      </span>
                    </button>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => openEdit(c)}
                        title="Edit"
                        className="p-2 border border-line hover:border-dark rounded-lg transition"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setToDelete(c)}
                        title="Delete"
                        className="p-2 border border-danger text-danger hover:bg-danger hover:text-white rounded-lg transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {formOpen && (
        <CouponFormModal
          initial={
            editing && {
              code: editing.code,
              type: editing.type,
              value: String(editing.value),
              minOrder: String(editing.minOrder || ""),
              expiresAt: editing.expiresAt || "",
              // an auto-made description stays automatic
              description:
                editing.description === describeCoupon(editing)
                  ? ""
                  : editing.description || "",
            }
          }
          onSave={handleSave}
          onClose={() => setFormOpen(false)}
        />
      )}

      <ConfirmModal
        open={!!toDelete}
        title={`Delete coupon ${toDelete?.code}?`}
        message="Customers will not be able to use it anymore. Old orders keep their discount."
        confirmLabel="Delete"
        onConfirm={() => {
          deleteCoupon(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

export default AdminCoupons;