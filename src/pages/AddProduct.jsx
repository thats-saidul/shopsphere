import { useNavigate } from "react-router-dom";
import { useProducts } from "../context/ProductContext";
import ProductForm from "../components/ProductForm";

function AddProduct() {
  const navigate = useNavigate();
  const { addProduct } = useProducts();

  const handleSubmit = (data) => {
    addProduct(data);
    navigate("/products"); // add hole list e jao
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