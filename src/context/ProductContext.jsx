import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import useLocalStorage from "../hooks/useLocalStorage";
import { getStock } from "../utils/inventory";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  // null = nothing saved yet, so the products must be fetched from the API
  const [saved, setProducts] = useLocalStorage("products", null);
  const products = saved ?? []; // pages always get an array

  // Categories: the saved list + every category a product uses
  const [savedCategories, setSavedCategories] = useLocalStorage(
    "categories",
    [],
  );
  const categories = [
    ...new Set([...savedCategories, ...products.map((p) => p.category)]),
  ].filter(Boolean);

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
        p.id === id ? { ...p, ...data, price: Number(data.price) } : p,
      ),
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

  // ---------- STOCK ----------
  const setStock = (id, stock) => {
    const clean = Math.max(0, Math.floor(Number(stock) || 0));
    setProducts(
      products.map((p) => (p.id === id ? { ...p, stock: clean } : p)),
    );
  };

  // After an order: take the bought quantities out of the stock
  // items: [{ productId, quantity }]
  const reduceStock = (items) => {
    setProducts((prev) =>
      (prev ?? []).map((p) => {
        const item = items.find((i) => i.productId === p.id);
        return item
          ? { ...p, stock: Math.max(0, getStock(p) - item.quantity) }
          : p;
      }),
    );
  };

  // ---------- CATEGORIES ----------
  const isTaken = (name, except = null) =>
    categories.some(
      (c) => c !== except && c.toLowerCase() === name.toLowerCase(),
    );

  const addCategory = (name) => {
    const clean = name.trim();
    if (!clean) return false;

    if (isTaken(clean)) {
      toast.error("This category already exists");
      return false;
    }

    setSavedCategories([...categories, clean]);
    toast.success("Category added");
    return true;
  };

  // Renames the category and moves all its products to the new name
  const renameCategory = (oldName, newName) => {
    const clean = newName.trim();
    if (!clean || clean === oldName) return false;

    if (isTaken(clean, oldName)) {
      toast.error("This category already exists");
      return false;
    }

    setSavedCategories(categories.map((c) => (c === oldName ? clean : c)));
    setProducts(
      products.map((p) =>
        p.category === oldName ? { ...p, category: clean } : p,
      ),
    );
    toast.success("Category updated");
    return true;
  };

  // moveTo: where its products go (needed when the category has products)
  const deleteCategory = (name, moveTo = "") => {
    const hasProducts = products.some((p) => p.category === name);

    if (hasProducts && !moveTo) {
      toast.error("Choose a category for its products first");
      return false;
    }

    setSavedCategories(categories.filter((c) => c !== name));
    if (hasProducts) {
      setProducts(
        products.map((p) =>
          p.category === name ? { ...p, category: moveTo } : p,
        ),
      );
    }
    toast.success("Category deleted");
    return true;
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
        setStock,
        reduceStock,
        categories,
        addCategory,
        renameCategory,
        deleteCategory,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export const useProducts = () => useContext(ProductContext);
