import { Link, useNavigate, useParams } from "react-router-dom";
import { useUsers } from "../context/UserContext";
import UserForm from "../components/UserForm";

function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { users, loading, updateUser } = useUsers();

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-xl border border-line animate-pulse" />
    );
  }

  const user = users.find((u) => String(u.id) === id);

  if (!user) {
    return (
      <div className="bg-white rounded-xl border border-line p-10 text-center">
        <h1 className="text-xl font-semibold">User not found</h1>
        <Link
          to="/users"
          className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-4 py-2 rounded-lg transition"
        >
          Back to Users
        </Link>
      </div>
    );
  }

  const handleSubmit = (data) => {
    updateUser(user.id, data);
    navigate("/users"); // go back to the list after saving
  };

  return (
    <UserForm
      key={user.id}
      heading="Edit User"
      submitLabel="Save Changes"
      currentId={user.id}
      initialValues={{
        firstname: user.name?.firstname ?? "",
        lastname: user.name?.lastname ?? "",
        username: user.username ?? "",
        email: user.email ?? "",
        password: user.password ?? "",
        phone: user.phone ?? "",
        city: user.address?.city ?? "",
        street: user.address?.street ?? "",
      }}
      onSubmit={handleSubmit}
    />
  );
}

export default EditUser;