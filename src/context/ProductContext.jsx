import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const STORAGE_KEY = "products";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      // 1. Age localStorage e dekho
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setProducts(JSON.parse(saved));
          setLoading(false);
          return; // pelei ekhanei sesh, API call lagbe na
        } catch {
          localStorage.removeItem(STORAGE_KEY); // data kharap hole muche dao
        }
      }

      // 2. Na pele API theke ano
      try {
        const res = await api.get("/products");
        setProducts(res.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
      } catch (err) {
        setError("Products load kora gelo na. Abar try koro.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  return (
    <ProductContext.Provider value={{ products, loading, error }}>
      {children}
    </ProductContext.Provider>
  );
}

// Sohoj vabe use korar jonno ekta chhoto hook
export const useProducts = () => useContext(ProductContext);