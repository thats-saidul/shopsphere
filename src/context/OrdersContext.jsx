import { createContext, useContext, useEffect } from "react";
import toast from "react-hot-toast";
import { getUserId } from "../utils/auth";
import useLocalStorage from "../hooks/useLocalStorage";
import { TRACKING_STEPS } from "../utils/tracking";
import { getFinalPrice } from "../utils/pricing";

const OrdersContext = createContext();

// Before the admin panel, every user had a separate "orders_<userId>" list.
// This joins them into one list. Repeated order numbers get a new number.
const collectOldOrders = () => {
  const all = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith("orders_") || key === "orders_all") continue;

    try {
      const list = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(list)) all.push(...list);
    } catch {
      // broken JSON → skip this key
    }
  }

  all.sort((a, b) => new Date(a.date) - new Date(b.date)); // oldest first

  const used = new Set();
  let nextId = Math.max(1000, ...all.map((o) => Number(o.id) || 0)) + 1;

  const fixed = all.map((order) => {
    if (!used.has(order.id)) {
      used.add(order.id);
      return order;
    }
    return { ...order, id: nextId++ }; // same number twice → give a new one
  });

  return fixed.reverse(); // newest first
};

export function OrdersProvider({ children }) {
  const userId = getUserId();

  // ALL orders of the shop (every customer). null = not set up yet
  const [saved, setAllOrders] = useLocalStorage("orders_all", null);
  const allOrders = saved ?? [];

  // First run: move the old per-user orders into the shared list
  useEffect(() => {
    if (saved === null) setAllOrders(collectOldOrders());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only the logged-in user's orders (used by the Orders page)
  const orders = allOrders.filter((o) => String(o.userId) === String(userId));

  const nextOrderId = () =>
    Math.max(1000, ...allOrders.map((o) => Number(o.id) || 0)) + 1;

  // Changes some fields of one order
  const changeOrder = (id, changes) => {
    setAllOrders((prev) =>
      (prev ?? []).map((o) => (o.id === id ? { ...o, ...changes } : o))
    );
  };

  // ---------- PLACE ----------
  // items: [{ productId, title, price, image, quantity }]
  // coupon: { code, discount } or null
  const placeOrder = ({ items, shipping, payment, coupon = null }) => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // Round to 2 decimals to avoid values like 109.94999999
    const total = Number((subtotal - (coupon?.discount ?? 0)).toFixed(2));

    const order = {
      id: nextOrderId(), // first order is #1001
      userId,
      date: new Date().toISOString(),
      status: "Processing",
      items,
      total,
      shipping,
      payment,
      coupon,
    };

    setAllOrders([order, ...allOrders]); // newest first
    toast.success("Order placed successfully");
    return order;
  };

  // ---------- CANCEL ----------
  const cancelOrder = (id) => {
    const now = new Date().toISOString();
    changeOrder(id, {
      status: "Cancelled",
      adminStatus: null,
      cancelledAt: now,
      statusUpdatedAt: now,
    });
    toast.success(`Order #${id} cancelled`);
  };

  // ---------- ADMIN: change the status ----------
  // statusKey: "auto" (follow the timeline again), a tracking step key or "cancelled"
  const updateOrderStatus = (id, statusKey) => {
    if (statusKey === "cancelled") {
      cancelOrder(id);
      return;
    }

    const now = new Date().toISOString();

    if (statusKey === "auto") {
      changeOrder(id, {
        status: "Processing",
        adminStatus: null,
        cancelledAt: null,
        statusUpdatedAt: now,
      });
    } else {
      const step = TRACKING_STEPS.find((s) => s.key === statusKey);
      if (!step) return;

      changeOrder(id, {
        status: step.label,
        adminStatus: step.key,
        cancelledAt: null,
        statusUpdatedAt: now,
      });
    }

    toast.success(`Order #${id} updated`);
  };

  // ---------- ADMIN: demo orders ----------
  // Creates random orders from the last 90 days, so the charts have data
  const addDemoOrders = (users, products, count = 30) => {
    if (users.length === 0 || products.length === 0) {
      toast.error("Users and products are needed first");
      return;
    }

    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    let id = nextOrderId();

    const demo = Array.from({ length: count }, () => {
      const user = pick(users);
      const date = new Date(Date.now() - Math.random() * 90 * 24 * 3600 * 1000);

      // 1–3 different products, 1–2 pieces each
      const chosen = new Map();
      const howMany = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < howMany; i++) {
        const p = pick(products);
        chosen.set(p.id, p);
      }

      const items = [...chosen.values()].map((p) => ({
        productId: p.id,
        title: p.title,
        price: getFinalPrice(p),
        image: p.image,
        quantity: 1 + Math.floor(Math.random() * 2),
      }));

      const total = Number(
        items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
      );
      const cancelled = Math.random() < 0.08; // about 1 in 12 is cancelled

      return {
        id: id++,
        userId: user.id,
        date: date.toISOString(),
        status: cancelled ? "Cancelled" : "Processing",
        cancelledAt: cancelled
          ? new Date(date.getTime() + 3600 * 1000).toISOString()
          : null,
        items,
        total,
        shipping: {
          fullName:
            `${user.name?.firstname ?? ""} ${user.name?.lastname ?? ""}`.trim(),
          phone: user.phone ?? "",
          city: user.address?.city ?? "",
          address: user.address?.street ?? "",
        },
        payment: Math.random() < 0.6 ? "cod" : "online",
        coupon: null,
        demo: true, // so they can be removed later
      };
    });

    const merged = [...allOrders, ...demo].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    setAllOrders(merged);
    toast.success(`${count} demo orders added`);
  };

  const removeDemoOrders = () => {
    setAllOrders(allOrders.filter((o) => !o.demo));
    toast.success("Demo orders removed");
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        allOrders,
        placeOrder,
        cancelOrder,
        updateOrderStatus,
        addDemoOrders,
        removeDemoOrders,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export const useOrders = () => useContext(OrdersContext);