import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

const STORAGE_KEY = "products";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      // 1. Check localStorage first
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setProducts(JSON.parse(saved));
          setLoading(false);
          return; // found it, no API call needed
        } catch {
          localStorage.removeItem(STORAGE_KEY); // remove corrupted data
        }
      }

      // 2. Otherwise fetch from the API
      try {
        const res = await api.get("/products");
        setProducts(res.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
      } catch (err) {
        setError("Could not load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // Updates the state and localStorage together
  const saveProducts = (list) => {
    setProducts(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  // ---------- ADD ----------
  const addProduct = (data) => {
    const newProduct = {
      ...data,
      // Highest id + 1 (the fake API always returns the same id, so we don't use it)
      id: Math.max(0, ...products.map((p) => Number(p.id))) + 1,
      price: Number(data.price),
      rating: { rate: 0, count: 0 },
    };

    saveProducts([newProduct, ...products]); // new product goes to the top
    api.post("/products", data).catch(() => {}); // fake API, ignore errors
    toast.success("Product added");
  };

  // ---------- UPDATE ----------
  const updateProduct = (id, data) => {
    const updated = products.map((p) =>
      p.id === id ? { ...p, ...data, price: Number(data.price) } : p
    );

    saveProducts(updated);
    api.put(`/products/${id}`, data).catch(() => {});
    toast.success("Product updated");
  };

  // ---------- DELETE ----------
  const deleteProduct = (id) => {
    saveProducts(products.filter((p) => p.id !== id));
    api.delete(`/products/${id}`).catch(() => {});
    toast.success("Product deleted");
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