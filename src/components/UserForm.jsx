import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsers } from "../context/UserContext";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

// Form er field gulo ekhane list kore rakhlam, tarpor loop kore dekhai
const fields = [
  { name: "firstname", label: "First name", type: "text" },
  { name: "lastname", label: "Last name", type: "text" },
  { name: "username", label: "Username", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "password", label: "Password", type: "password" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "city", label: "City", type: "text" },
  { name: "street", label: "Street", type: "text" },
];

function UserForm({ heading, initialValues, onSubmit, submitLabel, currentId }) {
  const navigate = useNavigate();
  const { users } = useUsers();
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(""); // lekha shuru korle error muche jabe
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Username onno kono user er shathe mile jabe na (nijer ta bade)
    const taken = users.some(
      (u) =>
        u.username.toLowerCase() === form.username.trim().toLowerCase() &&
        u.id !== currentId
    );

    if (taken) {
      setError("Ei username ta age thekei ache, onno ekta dao.");
      return;
    }

    onSubmit(form);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">{heading}</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-line p-6 space-y-5"
      >
        <div className="grid sm:grid-cols-2 gap-5">
          {fields.map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium mb-1">{label}</label>
              <input
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          ))}
        </div>

        {error && <p className="text-danger text-sm">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary hover:bg-primary-dark text-dark font-semibold px-6 py-2.5 rounded-lg transition"
          >
            {submitLabel}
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

export default UserForm;