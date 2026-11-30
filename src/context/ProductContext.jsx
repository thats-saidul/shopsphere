import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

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
          return;
        } catch {
          localStorage.removeItem(STORAGE_KEY);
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

  // State ar localStorage dutoi ek sathe bodlay
  const saveProducts = (list) => {
    setProducts(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  // ---------- ADD ----------
  const addProduct = (data) => {
    const newProduct = {
      ...data,
      // Sob se boro id + 1 (API er id te vorsa kori na, karon fake API sob somoy ekoi id dey)
      id: Math.max(0, ...products.map((p) => Number(p.id))) + 1,
      price: Number(data.price),
      rating: { rate: 0, count: 0 },
    };

    saveProducts([newProduct, ...products]);
    api.post("/products", data).catch(() => {});
    toast.success("Product added"); // ← notun
  };

  // ---------- UPDATE ----------
  const updateProduct = (id, data) => {
    const updated = products.map((p) =>
      p.id === id ? { ...p, ...data, price: Number(data.price) } : p
    );

   saveProducts(updated);
    api.put(`/products/${id}`, data).catch(() => {});
    toast.success("Product updated"); // ← notun
  };

  // ---------- DELETE ----------
   const deleteProduct = (id) => {
    saveProducts(products.filter((p) => p.id !== id));
    api.delete(`/products/${id}`).catch(() => {});
    toast.success("Product deleted"); // ← notun
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        error,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export const useProducts = () => useContext(ProductContext);