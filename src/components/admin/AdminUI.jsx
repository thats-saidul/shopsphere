// Small building blocks shared by every Admin Dashboard page

// Colors for chart slices (they work in both light and dark mode)
export const COLORS = [
  "#ffc20e",
  "#3b82f6",
  "#10b981",
  "#f43f5e",
  "#8b5cf6",
  "#f97316",
];

// Axis text style. The CSS variables change in dark mode, so the charts follow
export const axisTick = { fill: "var(--color-muted)", fontSize: 12 };

export const money = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const TONES = {
  primary: "bg-primary/20 text-dark dark:text-primary",
  blue: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  green: "bg-success/15 text-success",
  violet: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  orange: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  red: "bg-danger/15 text-danger",
};

// A number card: icon + label + big value (+ a small hint line)
export function StatCard({ icon: Icon, label, value, hint, tone = "primary" }) {
  return (
    <div className="bg-white rounded-xl border border-line p-5 flex items-center gap-4">
      <div
        className={`p-3 rounded-lg shrink-0 ${TONES[tone] ?? TONES.primary}`}
      >
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold truncate">{value}</p>
        {hint && <p className="text-xs text-muted truncate">{hint}</p>}
      </div>
    </div>
  );
}

// A white box with a header (title, subtitle, and something on the right)
export function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-xl border border-line overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div className="px-5 py-4 bg-page border-b border-line flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-semibold">{title}</h2>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// A white card with a title and a fixed-height area for the chart
export function ChartCard({ title, subtitle, action, children }) {
  return (
    <div className="bg-white rounded-xl border border-line p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {/* ResponsiveContainer needs a parent with a real height */}
      <div className="mt-4 h-72">{children}</div>
    </div>
  );
}

export function EmptyChart({ text }) {
  return (
    <div className="h-full flex items-center justify-center text-sm text-muted text-center px-4">
      {text}
    </div>
  );
}

// Our own chart tooltip, styled with Tailwind so it follows dark mode too
export function ChartTooltip({ active, payload, label, format = (v) => v }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-line rounded-lg px-3 py-2 text-sm shadow-lg">
      {/* Bar charts have a label. Pie slices use their own name */}
      <p className="font-medium capitalize">{label ?? payload[0].name}</p>
      {payload.map((item) => (
        <p key={item.dataKey ?? item.name} className="text-muted">
          {label !== undefined ? `${item.name}: ` : ""}
          <span className="font-semibold text-dark dark:text-white">
            {item.dataKey === "orders" ? item.value : format(item.value)}
          </span>
        </p>
      ))}
    </div>
  );
}

// A search box with an icon
export function SearchInput({ value, onChange, placeholder, icon: Icon }) {
  return (
    <div className="flex items-center gap-2 bg-white border border-line rounded-lg px-3 focus-within:border-primary w-full sm:w-72">
      {Icon && <Icon size={16} className="text-muted shrink-0" />}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full py-2 outline-none bg-transparent text-sm"
      />
    </div>
  );
}

// Pill buttons to pick one filter. options: [{ value, label, count? }]
export function FilterTabs({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
            value === o.value
              ? "bg-primary border-primary text-dark"
              : "bg-white border-line hover:border-dark"
          }`}
        >
          {o.label}
          {o.count !== undefined && (
            <span className="ml-1.5 text-xs opacity-70">{o.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}