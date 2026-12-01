import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import ImageUploader from "./ImageUploader";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

const emptyForm = {
  title: "",
  price: "",
  category: "",
  image: "",
  description: "",
};

function AddProductForm() {
  const navigate = useNavigate();
  const { products, addProduct } = useProducts();
  const [form, setForm] = useState(emptyForm);
  const [imageError, setImageError] = useState("");

  // Categories from existing products (used as suggestions)
  const categories = [...new Set(products.map((p) => p.category))];

  // Changes only the field that is being typed in
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // The image can arrive late (it is resized first), so use the newest form state
  const handleImageChange = (image) => {
    setForm((prev) => ({ ...prev, image }));
    setImageError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.image) {
      setImageError("Please add a product image.");
      return;
    }

    addProduct({ ...form, title: form.title.trim() });
    navigate("/products"); // go back to the list after adding
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Add Product</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-line p-6 space-y-5"
      >
        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Product name"
            className={inputClass}
            required
          />
        </div>

        {/* Price + Category */}
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium mb-1">Price ($)</label>
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="29.99"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <input
              name="category"
              list="category-list"
              value={form.category}
              onChange={handleChange}
              placeholder="Type or pick a category"
              className={inputClass}
              required
            />
            <datalist id="category-list">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Image: upload, drag & drop, or a link */}
        <div>
          <label className="block text-sm font-medium mb-2">Product image</label>
          <ImageUploader value={form.image} onChange={handleImageChange} />
          {imageError && (
            <p className="mt-2 text-sm text-danger">{imageError}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe the product"
            className={inputClass}
            required
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary hover:bg-primary-dark text-dark font-semibold px-6 py-2.5 rounded-lg transition"
          >
            Add Product
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="border border-line hover:border-dark px-6 py-2.5 rounded-lg font-medium transition"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProductForm;