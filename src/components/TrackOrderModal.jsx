import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  Bike,
  CalendarDays,
  Check,
  CircleX,
  ClipboardCheck,
  Copy,
  House,
  MapPin,
  PackageCheck,
  ShoppingBag,
  Timer,
  Truck,
  X,
} from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import useNow from "../hooks/useNow";
import {
  COURIER,
  formatDuration,
  getStatusStyle,
  getTracking,
} from "../utils/tracking";

// One icon for every tracking step
const STEP_ICONS = {
  placed: ClipboardCheck,
  confirmed: BadgeCheck,
  packed: PackageCheck,
  shipped: Truck,
  out: Bike,
  delivered: House,
  cancelled: CircleX,
};

// "Jun 13, 12:15 PM"
const formatTime = (ms) =>
  new Date(ms).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// "Fri, Jun 13, 2026"
const formatDay = (ms) =>
  new Date(ms).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

// "Jun 15"
const formatShortDay = (ms) =>
  new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// order: the order to track (null = modal closed)
// onCancelOrder(id): called after the user confirms the cancel
function TrackOrderModal({ order, onClose, onCancelOrder }) {
  const now = useNow(1000); // refresh every second, so the countdown is live
  const [copied, setCopied] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  // Esc closes the modal (but not while the cancel confirmation is open)
  useEffect(() => {
    if (!order) return;

    const handleKey = (e) => {
      if (e.key === "Escape" && !confirmCancel) onClose();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [order, confirmCancel, onClose]);

  // The page behind the modal should not scroll
  useEffect(() => {
    if (!order) return;

    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [order]);

  if (!order) return null;

  const t = getTracking(order, now);
  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const StatusIcon = STEP_ICONS[t.statusKey];

  // Cancelled: the finished steps + a red "Cancelled" step. Otherwise all steps
  const timeline = t.isCancelled
    ? [
        ...t.steps.filter((s) => s.done),
        {
          key: "cancelled",
          label: "Cancelled",
          description: "This order was cancelled.",
          time: t.cancelledAt,
          done: true,
        },
      ]
    : t.steps;

  // Right-hand card: estimated / delivered / cancelled date
  const dateCard = t.isCancelled
    ? {
        label: "Cancelled on",
        value: formatDay(t.cancelledAt),
        style: "bg-danger/10 text-danger",
      }
    : t.isDelivered
      ? {
          label: "Delivered on",
          value: formatDay(t.estimatedDelivery),
          style: "bg-success/10 text-success",
        }
      : {
          label: "Estimated delivery",
          value: formatDay(t.estimatedDelivery),
          style: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
        };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(t.trackingNumber);
      setCopied(true);
      toast.success("Tracking number copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy the tracking number");
    }
  };

  const handleCancel = () => {
    onCancelOrder(order.id);
    setConfirmCancel(false);
  };

  return (
    <>
      {/* Dark backdrop: clicking here closes the modal */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      >
        {/* Modal box: clicking inside does not close it */}
        <div
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="track-order-title"
          className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl"
        >
          {/* ---------- Header ---------- */}
          <div className="flex items-start justify-between gap-4 p-6 pb-5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-primary text-dark shrink-0">
                <ShoppingBag size={22} />
              </div>
              <div className="min-w-0">
                <h2 id="track-order-title" className="text-xl font-bold">
                  Track order #{order.id}
                </h2>
                <p className="text-sm text-muted">
                  {formatDay(new Date(order.date).getTime())}
                </p>
                <p className="text-sm text-muted">
                  {itemCount} items · ${order.total.toFixed(2)}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              title="Close"
              className="p-2 -mr-2 -mt-1 rounded-lg hover:bg-page transition"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-6 pb-6 space-y-6">
            {/* ---------- Status + date cards ---------- */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-4 ${getStatusStyle(t.statusKey)}`}>
                <p className="flex items-center gap-1.5 text-xs font-medium opacity-80">
                  <StatusIcon size={15} />
                  Status
                </p>
                <p className="mt-1 font-bold">{t.statusLabel}</p>
              </div>

              <div className={`rounded-xl p-4 ${dateCard.style}`}>
                <p className="flex items-center gap-1.5 text-xs font-medium opacity-80">
                  <CalendarDays size={15} />
                  {dateCard.label}
                </p>
                <p className="mt-1 font-bold">{dateCard.value}</p>
              </div>
            </div>

            {/* ---------- Progress bar + countdown ---------- */}
            {!t.isCancelled && (
              <div>
                <div className="flex flex-wrap justify-between gap-2 text-sm mb-2">
                  <span className="font-medium">{t.progress}% complete</span>
                  {t.next && (
                    <span className="flex items-center gap-1 text-muted">
                      <Timer size={14} />
                      {t.next.label} in {formatDuration(t.timeToNext)}
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-line overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      t.isDelivered ? "bg-success" : "bg-primary"
                    }`}
                    style={{ width: `${t.progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* ---------- Courier + tracking number ---------- */}
            <div className="flex items-center justify-between gap-3 border border-line rounded-xl px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <Truck size={20} className="text-muted shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted">
                    {COURIER} · Tracking number
                  </p>
                  <p className="font-mono font-semibold truncate">
                    {t.trackingNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCopy}
                title="Copy tracking number"
                className="p-2 border border-line hover:border-dark rounded-lg transition shrink-0"
              >
                {copied ? (
                  <Check size={16} className="text-success" />
                ) : (
                  <Copy size={16} />
                )}
              </button>
            </div>

            {/* ---------- Timeline ---------- */}
            <div>
              <h3 className="font-semibold mb-4">Tracking details</h3>

              <ol>
                {timeline.map((step, i) => {
                  const Icon = STEP_ICONS[step.key];
                  const isLast = i === timeline.length - 1;
                  const isCancelStep = step.key === "cancelled";
                  // The step we are on right now (gets a yellow pulsing circle)
                  const isCurrent =
                    !t.isCancelled && !t.isDelivered && i === t.currentIndex;
                  const nextStep = timeline[i + 1];

                  // Line color to the next step
                  let lineColor = "bg-line";
                  if (nextStep?.key === "cancelled") lineColor = "bg-danger";
                  else if (nextStep?.done) lineColor = "bg-success";

                  // Circle color
                  let circle = "bg-white border-2 border-line text-muted";
                  if (isCancelStep) circle = "bg-danger text-white";
                  else if (isCurrent) circle = "bg-primary text-dark";
                  else if (step.done) circle = "bg-success text-white";

                  const description =
                    step.key === "delivered" && step.done
                      ? `Delivered to ${order.shipping.address}, ${order.shipping.city}.`
                      : step.description;

                  return (
                    <li
                      key={step.key}
                      className="relative flex gap-4 pb-6 last:pb-0"
                    >
                      {/* Line down to the next step */}
                      {!isLast && (
                        <span
                          className={`absolute left-4 top-8 bottom-0 w-0.5 -translate-x-1/2 ${lineColor}`}
                        />
                      )}

                      {/* Circle */}
                      <div
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${circle}`}
                      >
                        {isCurrent && (
                          <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-40" />
                        )}
                        {step.done && !isCurrent && !isCancelStep ? (
                          <Check size={16} strokeWidth={3} />
                        ) : (
                          <Icon size={16} className="relative" />
                        )}
                      </div>

                      {/* Text */}
                      <div className="flex-1 min-w-0 flex flex-wrap items-start justify-between gap-x-3 gap-y-0.5 pt-1">
                        <div className="min-w-0">
                          <p
                            className={`font-medium ${
                              step.done ? "" : "text-muted"
                            } ${isCancelStep ? "text-danger" : ""}`}
                          >
                            {step.label}
                            {isCurrent && (
                              <span className="ml-2 align-middle text-[10px] uppercase tracking-wide font-bold bg-primary/20 text-dark dark:text-primary px-2 py-0.5 rounded-full">
                                Now
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-muted">{description}</p>
                        </div>
                        <p className="text-xs text-muted whitespace-nowrap pt-0.5">
                          {step.done
                            ? formatTime(step.time)
                            : `Expected ${formatShortDay(step.time)}`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* ---------- Address + items ---------- */}
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="border border-line rounded-xl p-4">
                <p className="flex items-center gap-1.5 text-muted mb-1">
                  <MapPin size={15} />
                  Delivery address
                </p>
                <p className="font-medium">{order.shipping.fullName}</p>
                <p>
                  {order.shipping.address}, {order.shipping.city}
                </p>
                <p className="text-muted">{order.shipping.phone}</p>
              </div>

              <div className="border border-line rounded-xl p-4">
                <p className="text-muted mb-2">Items in this order</p>
                <div className="flex items-center">
                  {order.items.slice(0, 4).map((item) => (
                    <Link
                      key={item.productId}
                      to={`/products/${item.productId}`}
                      title={item.title}
                      className="-ml-2 first:ml-0 w-11 h-11 rounded-full bg-photo p-1.5 ring-2 ring-line hover:ring-primary transition"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    </Link>
                  ))}
                  {order.items.length > 4 && (
                    <span className="-ml-2 w-11 h-11 rounded-full bg-page ring-2 ring-line flex items-center justify-center text-xs font-semibold">
                      +{order.items.length - 4}
                    </span>
                  )}
                </div>
                {order.coupon && (
                  <p className="mt-2 text-xs text-success">
                    Coupon {order.coupon.code} used
                  </p>
                )}
              </div>
            </div>

            {/* ---------- Buttons ---------- */}
            <div>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                {t.canCancel && (
                  <button
                    onClick={() => setConfirmCancel(true)}
                    className="border border-danger text-danger hover:bg-danger hover:text-white px-4 py-2.5 rounded-lg font-medium transition"
                  >
                    Cancel order
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="bg-primary hover:bg-primary-dark text-dark font-semibold px-6 py-2.5 rounded-lg transition"
                >
                  Done
                </button>
              </div>
              {t.canCancel && (
                <p className="mt-2 text-xs text-muted sm:text-right">
                  You can cancel until the order is shipped.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancel confirmation (outside the backdrop, so its clicks don't close the tracker) */}
      <ConfirmModal
        open={confirmCancel}
        title={`Cancel order #${order.id}?`}
        message="The order will be cancelled. This cannot be undone."
        confirmLabel="Yes, cancel it"
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}

export default TrackOrderModal;