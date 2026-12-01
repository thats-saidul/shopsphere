import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { getUserId } from "../utils/auth";
import useLocalStorage from "../hooks/useLocalStorage";

const CartContext = createContext();

// Builds the request body for the API
const buildBody = (userId, items) => ({
  userId,
  date: new Date().toISOString().split("T")[0],
  products: items,
});

export function CartProvider({ children }) {
  const userId = getUserId();

  // Every user has a separate cart. null = nothing saved yet
  const [savedCart, setCart] = useLocalStorage(`cart_${userId}`, null);
  const cart = savedCart ?? { id: null, items: [] }; // pages always get a cart object

  const [loading, setLoading] = useState(savedCart === null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (savedCart !== null) return; // cart is already saved, no API call needed

    const loadCart = async () => {
      if (!userId) {
        setError("User id not found. Please log in again.");
        setLoading(false);
        return;
      }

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

        setCart({ id: res.data[0]?.id ?? Date.now(), items });
      } catch (err) {
        setError("Could not load the cart. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run only once, when the provider mounts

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

    setCart({ ...cart, items });
    api.post("/carts", buildBody(userId, [{ productId, quantity }])).catch(() => {});
    toast.success("Added to cart");
  };

  // ---------- UPDATE quantity ----------
  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    const items = cart.items.map((i) =>
      i.productId === productId ? { ...i, quantity } : i
    );

    setCart({ ...cart, items });
    api.put(`/carts/${cart.id}`, buildBody(userId, items)).catch(() => {});
  };

  // ---------- REMOVE one product ----------
  const removeItem = (productId) => {
    const items = cart.items.filter((i) => i.productId !== productId);

    setCart({ ...cart, items });
    api.put(`/carts/${cart.id}`, buildBody(userId, items)).catch(() => {});
    toast.success("Removed from cart");
  };

  // ---------- CLEAR the whole cart ----------
  // silent = true skips the toast (used after placing an order)
  const clearCart = (silent = false) => {
    setCart({ ...cart, items: [] });
    api.delete(`/carts/${cart.id}`).catch(() => {});
    if (!silent) toast.success("Cart cleared");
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