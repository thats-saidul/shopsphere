import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import useLocalStorage from "../hooks/useLocalStorage";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  // null = nothing saved yet, so the products must be fetched from the API
  const [saved, setProducts] = useLocalStorage("products", null);
  const products = saved ?? []; // pages always get an array

  const [loading, setLoading] = useState(saved === null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (saved !== null) return; // data is already saved, no API call needed

    const loadProducts = async () => {
      try {
        const res = await api.get("/products");
        setProducts(res.data); // the hook saves it to localStorage too
      } catch (err) {
        setError("Could not load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run only once, when the provider mounts

  // ---------- ADD ----------
  const addProduct = (data) => {
    const newProduct = {
      ...data,
      // Highest id + 1 (the fake API always returns the same id, so we don't use it)
      id: Math.max(0, ...products.map((p) => Number(p.id))) + 1,
      price: Number(data.price),
      rating: { rate: 0, count: 0 },
    };

    setProducts([newProduct, ...products]); // new product goes to the top
    api.post("/products", data).catch(() => {}); // fake API, ignore errors
    toast.success("Product added");
  };

  // ---------- UPDATE ----------
  const updateProduct = (id, data) => {
    setProducts(
      products.map((p) =>
        p.id === id ? { ...p, ...data, price: Number(data.price) } : p
      )
    );
    api.put(`/products/${id}`, data).catch(() => {});
    toast.success("Product updated");
  };

  // ---------- DELETE ----------
  const deleteProduct = (id) => {
    setProducts(products.filter((p) => p.id !== id));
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