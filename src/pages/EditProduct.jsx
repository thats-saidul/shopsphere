import { Link, useNavigate, useParams } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import ProductForm from "../components/ProductForm";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, loading, updateProduct } = useProducts();

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  const product = products.find((p) => String(p.id) === id);

  if (!product) {
    return (
      <div className="bg-white rounded-xl border border-line p-10 text-center">
        <h1 className="text-xl font-semibold">Product not found</h1>
        <Link
          to="/products"
          className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2 rounded-lg transition"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const handleSubmit = (data) => {
    updateProduct(product.id, data);
    navigate(`/products/${product.id}`); // go to the details page after saving
  };

  return (
    <ProductForm
      key={product.id}
      heading="Edit Product"
      submitLabel="Save Changes"
      initialValues={{
        title: product.title,
        price: product.price,
        category: product.category,
        image: product.image,
        description: product.description,
      }}
      onSubmit={handleSubmit}
    />
  );
}

export default EditProduct;