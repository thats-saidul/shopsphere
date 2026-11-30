import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import { getUserId } from "../utils/auth";
import useLocalStorage from "../hooks/useLocalStorage";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const userId = getUserId();

  // Product ids the user liked. Every user has a separate list
  const [ids, setIds] = useLocalStorage(`wishlist_${userId}`, []);

  const isInWishlist = (productId) => ids.includes(productId);

  // Add if it is not in the list, remove if it is
  const toggleWishlist = (productId) => {
    if (ids.includes(productId)) {
      setIds(ids.filter((id) => id !== productId));
      toast.success("Removed from wishlist");
    } else {
      setIds([productId, ...ids]); // newest first
      toast.success("Added to wishlist");
    }
  };

  return (
    <WishlistContext.Provider value={{ ids, isInWishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);