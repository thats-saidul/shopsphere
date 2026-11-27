import { useNavigate } from "react-router-dom";
import { useUsers } from "../context/UserContext";
import UserForm from "../components/UserForm";

function AddUser() {
  const navigate = useNavigate();
  const { addUser } = useUsers();

  const handleSubmit = (data) => {
    addUser(data);
    navigate("/users"); // add hole list e jao
  };

  return (
    <UserForm
      heading="Add User"
      submitLabel="Add User"
      initialValues={{
        firstname: "",
        lastname: "",
        username: "",
        email: "",
        password: "",
        phone: "",
        city: "",
        street: "",
      }}
      onSubmit={handleSubmit}
    />
  );
}

export default AddUser;