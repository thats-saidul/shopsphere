import { useEffect, useState } from "react";
import { getUserId } from "../utils/auth";
import { buildNotifications } from "../utils/notifications";
import { useOrders } from "../context/OrdersContext";
import { useProducts } from "../context/ProductContext";
import { useCoupons } from "../context/CouponContext";
import { useRecentlyViewed } from "../context/RecentlyViewedContext";
import useLocalStorage from "./useLocalStorage";
import useNow from "./useNow";

const MAX_SAVED = 300; // keep the saved id lists small
const MAX_SHOWN = 40;

// The logged-in user's notifications + read / hide actions
function useNotifications() {
  const userId = getUserId();
  const { orders } = useOrders();
  const { products } = useProducts();
  const { liveCoupons } = useCoupons();
  const { viewed } = useRecentlyViewed();
  const now = useNow(30000); // new notifications appear on their own

  // Saved per user: when the list started + which ids are read or hidden
  const [saved, setSaved] = useLocalStorage(`notifications_${userId}`, null);
  const [firstSeen] = useState(() => Date.now());
  const state = saved ?? { since: firstSeen, read: [], hidden: [] };

  // First time: save the start time
  useEffect(() => {
    if (saved === null) setSaved({ since: firstSeen, read: [], hidden: [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const notifications = buildNotifications({
    orders,
    products,
    coupons: liveCoupons,
    viewed,
    since: state.since,
    now,
  })
    .filter((n) => !state.hidden.includes(n.id))
    .slice(0, MAX_SHOWN)
    .map((n) => ({
      ...n,
      // Things that happened before the list started count as already read
      unread: n.time >= state.since && !state.read.includes(n.id),
    }));

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Changes the saved state. change(current) returns the fields to update
  const update = (change) => {
    setSaved((prev) => {
      const current = prev ?? state;
      return { ...current, ...change(current) };
    });
  };

  const addIds = (list, ids) => [...new Set([...list, ...ids])].slice(-MAX_SAVED);

  const markRead = (id) => update((s) => ({ read: addIds(s.read, [id]) }));

  const markAllRead = () =>
    update((s) => ({ read: addIds(s.read, notifications.map((n) => n.id)) }));

  const hide = (id) =>
    update((s) => ({
      hidden: addIds(s.hidden, [id]),
      read: addIds(s.read, [id]),
    }));

  const clearAll = () =>
    update((s) => ({
      hidden: addIds(s.hidden, notifications.map((n) => n.id)),
      read: addIds(s.read, notifications.map((n) => n.id)),
    }));

  return { notifications, unreadCount, markRead, markAllRead, hide, clearAll };
}

export default useNotifications;