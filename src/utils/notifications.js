import { getTracking } from "./tracking";
import { getDiscount, getFinalPrice } from "./pricing";
import { getStock } from "./inventory";

// ---------- Notifications ----------
// Nothing is sent by a server. The list is worked out from data the app
// already has: the user's orders, the live coupons, discounts and what the
// user viewed. Every notification has a fixed id, so "read" can be saved.
//
// type: "order"    → order confirmed / cancelled
//       "shipping" → shipped, out for delivery, delivered
//       "discount" → coupons, deal of the day, a viewed product on sale

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Long product names are cut so the message stays short
const short = (text = "", max = 38) =>
  text.length > max ? `${text.slice(0, max - 1).trim()}…` : text;

// "2026-12-02" in the user's own time zone
const dateKey = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

// The small card inside a notification. status: where the order is right now
const orderCard = (order, status) => {
  const first = order.items[0];
  const more = order.items.length - 1;

  return {
    kind: "order",
    image: first?.image,
    title: more > 0 ? `${short(first?.title, 28)} +${more} more` : short(first?.title, 40),
    status,
    line: `Order #${order.id} · $${order.total.toFixed(2)}`,
  };
};

const productCard = (product, label) => {
  const discount = getDiscount(product);
  return {
    kind: "product",
    image: product.image,
    label,
    title: product.title,
    rating: product.rating?.rate ?? 0,
    reviews: product.rating?.count ?? 0,
    price: getFinalPrice(product),
    oldPrice: discount > 0 ? Number(product.price) : null,
  };
};

// Builds the full list, newest first
// orders: the user's orders, coupons: the live coupons,
// viewed: recently viewed [{ id, viewedAt }], since: when this user's list started
export const buildNotifications = ({
  orders,
  products,
  coupons,
  viewed,
  since,
  now = Date.now(),
}) => {
  const list = [];
  const byId = new Map(products.map((p) => [p.id, p]));

  // ---------- 1. Orders + shipping updates ----------
  orders.forEach((order) => {
    const t = getTracking(order, now);
    const name = short(order.items[0]?.title ?? "your items");

    list.push({
      id: `order-${order.id}-placed`,
      type: "order",
      time: new Date(order.date).getTime(),
      text: `Thanks for your order! Order #${order.id} is confirmed and we are getting it ready.`,
      highlight: `Order #${order.id}`,
      link: "/orders",
      card: orderCard(order, t.statusLabel),
    });

    // One notification for each shipping step that has happened
    const updates = {
      shipped: {
        text: `Your package with "${name}" is on the way!`,
        highlight: name,
      },
      out: {
        text: `Order #${order.id} is out for delivery. Our rider will reach you today.`,
        highlight: `Order #${order.id}`,
      },
      delivered: {
        text: `Order #${order.id} has been delivered. Enjoy your new things!`,
        highlight: `Order #${order.id}`,
      },
    };

    t.steps.forEach((step) => {
      const update = updates[step.key];
      if (!step.done || !update) return;

      list.push({
        id: `order-${order.id}-${step.key}`,
        type: "shipping",
        time: step.time,
        ...update,
        link: "/orders",
        card: orderCard(order, t.statusLabel),
      });
    });

    if (t.isCancelled) {
      list.push({
        id: `order-${order.id}-cancelled`,
        type: "order",
        time: t.cancelledAt,
        text: `Order #${order.id} was cancelled. You were not charged for it.`,
        highlight: `Order #${order.id}`,
        link: "/orders",
        card: orderCard(order, t.statusLabel),
      });
    }
  });

  // ---------- 2. Coupons ----------
  coupons.forEach((coupon) => {
    list.push({
      id: `coupon-${coupon.code}`,
      type: "discount",
      // Coupons made by the admin have a date. The first ones count from "since"
      time: coupon.createdAt ? new Date(coupon.createdAt).getTime() : since,
      text: `Use code "${coupon.code}" at checkout: ${coupon.description}.`,
      highlight: coupon.code,
      link: "/products",
      card: {
        kind: "coupon",
        code: coupon.code,
        title: coupon.type === "flat" ? `$${coupon.value} off` : `${coupon.value}% off`,
        line: coupon.minOrder ? `On orders over $${coupon.minOrder}` : "On any order",
      },
    });
  });

  // ---------- 3. Deal of the day (at 9 AM, today and yesterday) ----------
  const deals = products
    .filter((p) => getDiscount(p) >= 20 && getStock(p) > 0)
    .sort(
      (a, b) =>
        getDiscount(b) - getDiscount(a) ||
        (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0)
    );

  if (deals.length > 0) {
    [0, 1].forEach((daysAgo) => {
      const day = new Date(now);
      day.setHours(9, 0, 0, 0);
      day.setDate(day.getDate() - daysAgo);
      if (day.getTime() > now) return; // today's deal comes at 9 AM

      // A different product every day
      const product = deals[Math.floor(day.getTime() / DAY) % deals.length];
      const name = short(product.title);

      list.push({
        id: `deal-${dateKey(day.getTime())}`,
        type: "discount",
        time: day.getTime(),
        text: `Deal of the day: "${name}" is now ${getDiscount(product)}% off. Grab it before it is gone!`,
        highlight: name,
        link: `/products/${product.id}`,
        card: productCard(product, `${getDiscount(product)}% OFF today`),
      });
    });
  }

  // ---------- 4. A viewed product that is on sale (1 hour after viewing) ----------
  const reminder = viewed.find((v) => {
    const product = byId.get(v.id);
    return (
      product &&
      now - new Date(v.viewedAt).getTime() >= HOUR &&
      getDiscount(product) > 0 &&
      getStock(product) > 0
    );
  });

  if (reminder) {
    const product = byId.get(reminder.id);
    const name = short(product.title);
    const viewedAt = new Date(reminder.viewedAt).getTime();

    list.push({
      id: `viewed-${product.id}-${dateKey(viewedAt)}`,
      type: "discount",
      time: viewedAt + HOUR,
      text: `Still thinking about "${name}"? It is in stock and ${getDiscount(product)}% off right now.`,
      highlight: name,
      link: `/products/${product.id}`,
      card: productCard(product, "Ready stock"),
    });
  }

  return list
    .filter((n) => n.time <= now)
    .sort((a, b) => b.time - a.time);
};