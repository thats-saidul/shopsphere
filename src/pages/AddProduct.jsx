import { useNavigate } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import ProductForm from "../components/ProductForm";

function AddProduct() {
  const navigate = useNavigate();
  const { addProduct } = useProducts();

  const handleSubmit = (data) => {
    addProduct(data);
    navigate("/products"); // go back to the list after adding
  };

  return (
    <ProductForm
      heading="Add Product"
      submitLabel="Add Product"
      initialValues={{
        title: "",
        price: "",
        category: "",
        image: "",
        description: "",
      }}
      onSubmit={handleSubmit}
    />
  );
}

export default AddProduct;