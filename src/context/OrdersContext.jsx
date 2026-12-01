import { createContext, useContext } from "react";
import toast from "react-hot-toast";
import { getUserId } from "../utils/auth";
import useLocalStorage from "../hooks/useLocalStorage";

const OrdersContext = createContext();

export function OrdersProvider({ children }) {
  const userId = getUserId();

  // Every user has a separate order history
  const [orders, setOrders] = useLocalStorage(`orders_${userId}`, []);

  // items: [{ productId, title, price, image, quantity }]
  const placeOrder = ({ items, shipping, payment }) => {
    // Round to 2 decimals to avoid values like 109.94999999
    const total = Number(
      items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
    );

    const order = {
      id: Math.max(1000, ...orders.map((o) => o.id)) + 1, // first order is #1001
      userId,
      date: new Date().toISOString(),
      status: "Processing",
      items,
      total,
      shipping,
      payment,
    };

    setOrders([order, ...orders]); // newest first
    toast.success("Order placed successfully");
    return order;
  };

  return (
    <OrdersContext.Provider value={{ orders, placeOrder }}>
      {children}
    </OrdersContext.Provider>
  );
}

export const useOrders = () => useContext(OrdersContext);