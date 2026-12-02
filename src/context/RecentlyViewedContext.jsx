import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import { getUserId } from "../utils/auth";
import useLocalStorage from "../hooks/useLocalStorage";

const RecentlyViewedContext = createContext();

const MAX_ITEMS = 12; // only the last 12 products are kept

export function RecentlyViewedProvider({ children }) {
  const userId = getUserId();

  // [{ id, viewedAt }], newest first. Every user has a separate list
  const [viewed, setViewed] = useLocalStorage(`viewed_${userId}`, []);

  // Puts the product at the front (no duplicates) and keeps the last 12
  const addViewed = (productId) => {
    setViewed((prev) => {
      if (prev[0]?.id === productId) return prev; // already the latest, no change

      return [
        { id: productId, viewedAt: new Date().toISOString() },
        ...prev.filter((v) => v.id !== productId),
      ].slice(0, MAX_ITEMS);
    });
  };

  const removeViewed = (productId) => {
    setViewed((prev) => prev.filter((v) => v.id !== productId));
  };

  const clearViewed = () => {
    setViewed([]);
    toast.success("History cleared");
  };

  return (
    <RecentlyViewedContext.Provider
      value={{ viewed, addViewed, removeViewed, clearViewed }}
    >
      {children}
    </RecentlyViewedContext.Provider>
  );
}

export const useRecentlyViewed = () => useContext(RecentlyViewedContext);