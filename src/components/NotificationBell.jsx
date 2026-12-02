import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowRight,
  BadgeCheck,
  BadgePercent,
  Bell,
  BellOff,
  CheckCheck,
  CircleX,
  Copy,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import useNotifications from "../hooks/useNotifications";

// Who "sends" each type of notification
const SENDERS = {
  order: { name: "ShopSphere Orders", icon: ShoppingBag, style: "bg-dark text-primary" },
  shipping: { name: "ShopSphere Delivery", icon: Truck, style: "bg-sky-500 text-white" },
  discount: { name: "ShopSphere Deals", icon: BadgePercent, style: "bg-danger text-white" },
};

const TABS = [
  { value: "all", label: "All" },
  { value: "orders", label: "Orders" }, // order + shipping
  { value: "deals", label: "Deals" }, // discount
];

const inTab = (n, tab) =>
  tab === "all" ||
  (tab === "orders" && n.type !== "discount") ||
  (tab === "deals" && n.type === "discount");

const startOfDay = (ms) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// "Today", "Yesterday" or "Earlier"
const dayGroup = (time, now) => {
  const today = startOfDay(now);
  if (time >= today) return "Today";
  if (time >= today - 24 * 60 * 60 * 1000) return "Yesterday";
  return "Earlier";
};

// "now", "30m", "5h" for today, "12:05" for yesterday, "Nov 28" for older
const timeLabel = (time, now) => {
  const minutes = Math.floor((now - time) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  if (time >= startOfDay(now)) return `${Math.floor(minutes / 60)}h`;
  if (dayGroup(time, now) === "Yesterday") {
    return new Date(time).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  return new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// The message, with the product name / order number in bold
function Message({ text, highlight }) {
  const index = highlight ? text.indexOf(highlight) : -1;
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <strong className="font-semibold text-dark dark:text-white">
        {highlight}
      </strong>
      {text.slice(index + highlight.length)}
    </>
  );
}

// The small card under the message (product, order or coupon)
function NotificationCard({ card }) {
  const copyCode = async (e) => {
    e.stopPropagation(); // don't open the link
    try {
      await navigator.clipboard.writeText(card.code);
      toast.success(`Code ${card.code} copied`);
    } catch {
      toast.error("Could not copy the code");
    }
  };

  return (
    <div className="mt-2.5 flex items-center gap-3 border border-line rounded-xl p-2.5 bg-white">
      {card.kind === "coupon" ? (
        <div className="w-14 h-14 shrink-0 rounded-lg bg-danger/10 text-danger flex items-center justify-center">
          <BadgePercent size={26} />
        </div>
      ) : (
        <img
          src={card.image}
          alt=""
          className="w-14 h-14 shrink-0 object-contain bg-photo rounded-lg p-1"
        />
      )}

      <div className="flex-1 min-w-0 text-xs">
        {card.kind === "product" && (
          <>
            <p className="font-semibold text-orange-600 dark:text-orange-400">
              {card.label}
            </p>
            <p className="text-sm font-medium line-clamp-1">{card.title}</p>
            <p className="flex items-center gap-1 text-muted">
              <Star size={12} className="fill-primary text-primary" />
              <span className="font-medium text-dark dark:text-white">
                {card.rating}
              </span>
              ({card.reviews} reviews)
            </p>
            <p className="mt-0.5">
              <span className="text-sm font-bold">${card.price.toFixed(2)}</span>
              {card.oldPrice && (
                <span className="ml-1.5 text-muted line-through">
                  ${card.oldPrice.toFixed(2)}
                </span>
              )}
            </p>
          </>
        )}

        {card.kind === "order" && (
          <>
            <p className="text-sm font-medium line-clamp-1">{card.title}</p>
            <p className="text-muted">
              Current status:{" "}
              <span className="font-semibold text-dark dark:text-white">
                {card.status}
              </span>
            </p>
            <p className="text-muted">{card.line}</p>
          </>
        )}

        {card.kind === "coupon" && (
          <>
            <p className="text-sm font-bold">{card.title}</p>
            <p className="text-muted">{card.line}</p>
            <button
              onClick={copyCode}
              className="mt-1 inline-flex items-center gap-1 font-mono font-semibold border border-dashed border-primary-dark rounded px-1.5 py-0.5 hover:bg-primary/10 transition"
              title="Copy code"
            >
              {card.code}
              <Copy size={11} />
            </button>
          </>
        )}
      </div>

      <span className="w-9 h-9 shrink-0 rounded-full border border-line flex items-center justify-center text-dark dark:text-white">
        <ArrowRight size={16} />
      </span>
    </div>
  );
}

// Bell icon in the top bar + the notification panel
function NotificationBell() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markRead, markAllRead, hide, clearAll } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("all");
  const boxRef = useRef(null);
  const seenIds = useRef(null);
  const now = Date.now();

  // Close when clicking outside, or with Esc
  useEffect(() => {
    if (!open) return;

    const handleClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    const handleKey = (e) => e.key === "Escape" && setOpen(false);

    document.addEventListener("mousedown", handleClick);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  // A small pop-up when a new shipping update or deal arrives while the app is open
  const idKey = notifications.map((n) => n.id).join(",");
  useEffect(() => {
    if (seenIds.current === null) {
      seenIds.current = new Set(notifications.map((n) => n.id)); // first load: no pop-ups
      return;
    }

    notifications.forEach((n) => {
      if (seenIds.current.has(n.id)) return;
      seenIds.current.add(n.id);
      // "Order placed" already has its own message on the checkout page
      if (n.unread && !n.id.endsWith("-placed")) {
        toast(n.text, { icon: "🔔", duration: 4000 });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idKey]);

  const openNotification = (n) => {
    markRead(n.id);
    setOpen(false);
    navigate(n.link);
  };

  const shown = notifications.filter((n) => inTab(n, tab));
  const groups = ["Today", "Yesterday", "Earlier"]
    .map((label) => ({
      label,
      items: shown.filter((n) => dayGroup(n.time, now) === label),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div ref={boxRef} className="relative">
      {/* The bell */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ""}`}
        aria-expanded={open}
        className={`relative p-2 rounded-full transition ${
          open ? "bg-page" : "hover:bg-page"
        }`}
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-danger text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* The panel */}
      {open && (
        <div className="fixed inset-x-2 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[420px] z-30 bg-white border border-line rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3">
            <h2 className="text-lg font-semibold">Notifications</h2>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs font-medium text-muted hover:text-dark dark:hover:text-white px-2 py-1 rounded-lg hover:bg-page transition"
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="p-1 text-muted hover:text-dark dark:hover:text-white transition"
              >
                <CircleX size={22} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 px-5 border-b border-line">
            {TABS.map((t) => {
              const count = notifications.filter(
                (n) => n.unread && inTab(n, t.value)
              ).length;
              return (
                <button
                  key={t.value}
                  onClick={() => setTab(t.value)}
                  className={`flex items-center gap-1.5 px-3 py-2 -mb-px border-b-2 text-sm font-medium transition ${
                    tab === t.value
                      ? "border-primary text-dark dark:text-white"
                      : "border-transparent text-muted hover:text-dark dark:hover:text-white"
                  }`}
                >
                  {t.label}
                  {count > 0 && (
                    <span className="min-w-5 px-1 rounded-full bg-danger/15 text-danger text-xs">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* List */}
          <div className="max-h-[min(70vh,560px)] overflow-y-auto">
            {groups.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <BellOff size={36} className="mx-auto text-muted" />
                <p className="mt-3 font-semibold">You are all caught up</p>
                <p className="text-sm text-muted">
                  Order updates and deals will show up here.
                </p>
              </div>
            ) : (
              groups.map((group) => (
                <div key={group.label}>
                  <p className="px-5 pt-4 pb-1 text-xs font-semibold text-muted uppercase tracking-wide">
                    {group.label}
                  </p>

                  {group.items.map((n) => {
                    const sender = SENDERS[n.type];
                    const Icon = sender.icon;

                    return (
                      <div
                        key={n.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openNotification(n)}
                        onKeyDown={(e) => e.key === "Enter" && openNotification(n)}
                        className={`group flex gap-3 px-5 py-3 cursor-pointer transition hover:bg-page ${
                          n.unread ? "bg-primary/5" : ""
                        }`}
                      >
                        {/* Sender logo */}
                        <div
                          className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${sender.style}`}
                        >
                          <Icon size={18} />
                        </div>

                        {/* Sender, message and card */}
                        <div className="flex-1 min-w-0">
                          <p className="flex items-center gap-1 font-semibold">
                            {sender.name}
                            <BadgeCheck
                              size={16}
                              className="fill-sky-500 text-white shrink-0"
                            />
                          </p>

                          <p className="text-sm text-muted leading-snug">
                            <Message text={n.text} highlight={n.highlight} />
                          </p>

                          {n.card && <NotificationCard card={n.card} />}
                        </div>

                        {/* Time, unread dot, remove button */}
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <span className="text-xs text-muted whitespace-nowrap">
                            {timeLabel(n.time, now)}
                          </span>
                          {n.unread && (
                            <span className="w-2 h-2 rounded-full bg-danger" />
                          )}
                          {/* Remove (shows on mouse over) */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              hide(n.id);
                            }}
                            aria-label="Remove notification"
                            title="Remove"
                            className="p-0.5 rounded-full text-muted hover:text-danger opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="flex justify-end px-5 py-2.5 border-t border-line">
              <button
                onClick={clearAll}
                className="text-xs font-medium text-danger hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;