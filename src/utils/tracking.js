// ---------- Order tracking (demo) ----------
// There is no real courier, so the status is worked out from the time that has
// passed since the order was placed. Every step happens "after" X hours.

// 1 = real time. Make it bigger to watch an order move faster while testing:
// 60   → 1 hour passes in 1 minute (whole trip ≈ 72 minutes)
// 3600 → 1 hour passes in 1 second (whole trip ≈ 72 seconds)
export const SPEED = 1;

const HOUR = (60 * 60 * 1000) / SPEED;

export const COURIER = "ShopSphere Express";

export const TRACKING_STEPS = [
  {
    key: "placed",
    label: "Order Placed",
    description: "We have received your order.",
    after: 0,
  },
  {
    key: "confirmed",
    label: "Confirmed",
    description: "Your order has been confirmed.",
    after: 0.5,
  },
  {
    key: "packed",
    label: "Packed",
    description: "Your items are packed and ready to ship.",
    after: 6,
  },
  {
    key: "shipped",
    label: "Shipped",
    description: `Handed over to ${COURIER}.`,
    after: 24,
  },
  {
    key: "out",
    label: "Out for Delivery",
    description: "Our rider is on the way to you.",
    after: 60,
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Your order has been delivered. Enjoy!",
    after: 72,
  },
];

// Badge colors for every status (they work in light and dark mode)
const STATUS_STYLES = {
  placed: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  confirmed: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  packed: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  shipped: "bg-primary/20 text-dark dark:text-primary",
  out: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  delivered: "bg-success/15 text-success",
  cancelled: "bg-danger/15 text-danger",
};

export const getStatusStyle = (key) =>
  STATUS_STYLES[key] ?? STATUS_STYLES.placed;

// Everything the tracking screens need for one order
export const getTracking = (order, now = Date.now()) => {
  const start = new Date(order.date).getTime();
  const isCancelled = order.status === "Cancelled";
  const cancelledAt = order.cancelledAt
    ? new Date(order.cancelledAt).getTime()
    : start;

  // Set by the admin: the order stays on this step (it does not move on its own)
  const manualIndex = TRACKING_STEPS.findIndex(
    (s) => s.key === order.adminStatus
  );
  const isManual = !isCancelled && manualIndex >= 0;
  const updatedAt = order.statusUpdatedAt
    ? new Date(order.statusUpdatedAt).getTime()
    : now;

  // A cancelled order stops moving at the moment it was cancelled
  const until = isCancelled ? cancelledAt : now;

  const steps = TRACKING_STEPS.map((step, i) => {
    const time = start + step.after * HOUR;

    if (isManual) {
      const done = i <= manualIndex;
      return {
        ...step,
        // finished early by the admin → show the update time
        // not finished yet → never show a date in the past
        time: done ? Math.min(time, updatedAt) : Math.max(time, now),
        done,
      };
    }

    return { ...step, time, done: time <= until };
  });

  // Index of the last finished step (0 = Order Placed)
  const currentIndex = steps.reduce((last, s, i) => (s.done ? i : last), 0);
  const current = steps[currentIndex];
  // Manual status → no countdown, because the admin decides the next step
  const next =
    isCancelled || isManual ? null : (steps[currentIndex + 1] ?? null);
  const shippedIndex = steps.findIndex((s) => s.key === "shipped");

  return {
    steps,
    currentIndex,
    statusKey: isCancelled ? "cancelled" : current.key,
    statusLabel: isCancelled ? "Cancelled" : current.label,
    isCancelled,
    isManual,
    cancelledAt,
    isDelivered: !isCancelled && current.key === "delivered",
    next, // the next step, or null
    timeToNext: next ? Math.max(0, next.time - now) : 0, // in ms
    estimatedDelivery: steps[steps.length - 1].time,
    progress: Math.round((currentIndex / (steps.length - 1)) * 100),
    canCancel: !isCancelled && currentIndex < shippedIndex, // only before shipping
    trackingNumber: `SSX${order.id}${String(start).slice(-6)}`,
  };
};

// ms → "2d 4h" / "3h 20m" / "45m" / "30s"
export const formatDuration = (ms) => {
  const totalMinutes = Math.floor(ms / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${Math.max(1, Math.floor(ms / 1000))}s`;
};