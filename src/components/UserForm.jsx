import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsers } from "../context/UserContext";
import { inputClass, inputErrorClass } from "../utils/formStyles";
import FormField from "./FormField";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// The form fields, in screen order. Set required to false to make a field optional
const fields = [
  { name: "firstname", label: "First name", type: "text", required: true },
  { name: "lastname", label: "Last name", type: "text", required: true },
  { name: "username", label: "Username", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Password", type: "password", required: true },
  { name: "phone", label: "Phone", type: "text", required: true },
  { name: "city", label: "City", type: "text", required: true },
  { name: "street", label: "Street", type: "text", required: true },
];

function UserForm({ heading, initialValues, onSubmit, submitLabel, currentId }) {
  const navigate = useNavigate();
  const { users } = useUsers();
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({}); // { fieldName: "message" }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // The user is fixing this field, so hide its message
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  // Checks everything and returns { fieldName: "message" } (empty when all is fine)
  const validate = () => {
    const next = {};

    fields.forEach(({ name, label, required }) => {
      if (required && !String(form[name]).trim()) {
        next[name] = `${label} is required.`;
      }
    });

    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    // The username must not match another user (ignoring the user being edited)
    if (
      form.username.trim() &&
      users.some(
        (u) =>
          u.username.toLowerCase() === form.username.trim().toLowerCase() &&
          u.id !== currentId
      )
    ) {
      next.username = "This username is already taken.";
    }

    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const found = validate();
    setErrors(found);

    // Stop at the first invalid field and put the cursor there
    const firstInvalid = fields.find(({ name }) => found[name]);
    if (firstInvalid) {
      document.getElementById(firstInvalid.name)?.focus();
      return;
    }

    onSubmit(form);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">{heading}</h1>
      <p className="text-sm text-muted mb-6">
        Fields marked with <span className="text-danger">*</span> are required.
      </p>

      {/* noValidate: the browser popups are off, we show our own messages */}
      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-line p-6 space-y-5"
      >
        <div className="grid sm:grid-cols-2 gap-5">
          {fields.map(({ name, label, type, required }) => (
            <FormField
              key={name}
              label={label}
              htmlFor={name}
              required={required}
              error={errors[name]}
            >
              <input
                id={name}
                name={name}
                type={type}
                value={form[name]}
                onChange={handleChange}
                className={errors[name] ? inputErrorClass : inputClass}
                aria-invalid={!!errors[name]}
                required={required}
              />
            </FormField>
          ))}
        </div>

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