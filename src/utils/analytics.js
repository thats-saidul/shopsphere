// ---------- Sales analytics ----------
// Groups orders into days, weeks or months for the charts.
// Cancelled orders are not counted as sales.

export const isPaid = (order) => order.status !== "Cancelled";

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Monday of that week
const startOfWeek = (date) => {
  const d = startOfDay(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};

const startOfMonth = (date) => {
  const d = startOfDay(date);
  d.setDate(1);
  return d;
};

const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

const addMonths = (date, n) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
};

const shortDay = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

// count: how many bars, start: first moment of a period, step: move n periods
const RANGES = {
  daily: {
    count: 14,
    start: startOfDay,
    step: (d, n) => addDays(d, n),
    label: shortDay,
  },
  weekly: {
    count: 12,
    start: startOfWeek,
    step: (d, n) => addDays(d, n * 7),
    label: shortDay, // the Monday of the week
  },
  monthly: {
    count: 12,
    start: startOfMonth,
    step: (d, n) => addMonths(d, n),
    label: (d) =>
      d.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
  },
};

export const RANGE_OPTIONS = [
  { value: "daily", label: "Daily", hint: "Last 14 days" },
  { value: "weekly", label: "Weekly", hint: "Last 12 weeks" },
  { value: "monthly", label: "Monthly", hint: "Last 12 months" },
];

// range: "daily" | "weekly" | "monthly"
// Returns [{ label, sales, orders }], oldest first, empty periods included
export const getSalesSeries = (orders, range = "daily") => {
  const r = RANGES[range] ?? RANGES.daily;
  const current = r.start(new Date());

  const buckets = Array.from({ length: r.count }, (_, i) => {
    const from = r.step(current, i - (r.count - 1));
    return {
      from: from.getTime(),
      to: r.step(from, 1).getTime(),
      label: r.label(from),
      sales: 0,
      orders: 0,
    };
  });

  orders.filter(isPaid).forEach((order) => {
    const time = new Date(order.date).getTime();
    const bucket = buckets.find((b) => time >= b.from && time < b.to);
    if (bucket) {
      bucket.sales += order.total;
      bucket.orders += 1;
    }
  });

  return buckets.map(({ label, sales, orders: count }) => ({
    label,
    sales: Math.round(sales * 100) / 100,
    orders: count,
  }));
};

// This period vs the one before, in % (e.g. 12 = "+12%")
export const getGrowth = (series) => {
  const last = series[series.length - 1]?.sales ?? 0;
  const before = series[series.length - 2]?.sales ?? 0;
  if (before === 0) return last > 0 ? 100 : 0;
  return Math.round(((last - before) / before) * 100);
};