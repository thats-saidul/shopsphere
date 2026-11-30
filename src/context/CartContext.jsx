import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { getUserId } from "../utils/auth";

const CartContext = createContext();

// Builds the request body for the API
const buildBody = (userId, items) => ({
  userId,
  date: new Date().toISOString().split("T")[0],
  products: items,
});

export function CartProvider({ children }) {
  const userId = getUserId();
  const storageKey = `cart_${userId}`; // every user has a separate cart

  const [cart, setCart] = useState({ id: null, items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCart = async () => {
      if (!userId) {
        setError("User id not found. Please log in again.");
        setLoading(false);
        return;
      }

      // 1. Check localStorage first
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setCart(JSON.parse(saved));
          setLoading(false);
          return;
        } catch {
          localStorage.removeItem(storageKey);
        }
      }

      // 2. Otherwise fetch this user's cart from the API
      try {
        const res = await api.get(`/carts/user/${userId}`);

        // A user can have several carts, so merge them into one list
        const merged = {};
        res.data.forEach((c) => {
          c.products.forEach(({ productId, quantity }) => {
            merged[productId] = (merged[productId] || 0) + quantity;
          });
        });

        const items = Object.entries(merged).map(([productId, quantity]) => ({
          productId: Number(productId),
          quantity,
        }));

        const fresh = { id: res.data[0]?.id ?? Date.now(), items };
        setCart(fresh);
        localStorage.setItem(storageKey, JSON.stringify(fresh));
      } catch (err) {
        setError("Could not load the cart. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  // Updates the state and localStorage together
  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem(storageKey, JSON.stringify(newCart));
  };

  // ---------- ADD ----------
  const addToCart = (productId, quantity = 1) => {
    const exists = cart.items.some((i) => i.productId === productId);

    const items = exists
      ? cart.items.map((i) =>
          i.productId === productId
            ? { ...i, quantity: i.quantity + quantity }
            : i
        )
      : [...cart.items, { productId, quantity }];

    saveCart({ ...cart, items });
    api.post("/carts", buildBody(userId, [{ productId, quantity }])).catch(() => {});
    toast.success("Added to cart");
  };

  // ---------- UPDATE quantity ----------
  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    const items = cart.items.map((i) =>
      i.productId === productId ? { ...i, quantity } : i
    );

    saveCart({ ...cart, items });
    api.put(`/carts/${cart.id}`, buildBody(userId, items)).catch(() => {});
  };

  // ---------- REMOVE one product ----------
  const removeItem = (productId) => {
    const items = cart.items.filter((i) => i.productId !== productId);

    saveCart({ ...cart, items });
    api.put(`/carts/${cart.id}`, buildBody(userId, items)).catch(() => {});
    toast.success("Removed from cart");
  };

  // ---------- CLEAR the whole cart ----------
  const clearCart = () => {
    saveCart({ ...cart, items: [] });
    api.delete(`/carts/${cart.id}`).catch(() => {});
    toast.success("Cart cleared");
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);