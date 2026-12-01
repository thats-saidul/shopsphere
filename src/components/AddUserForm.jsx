import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUsers } from "../context/UserContext";
import { locations } from "../data/locations";
import { inputClass, inputErrorClass } from "../utils/formStyles";
import FormField, { RequiredMark } from "./FormField";
import PasswordInput from "./PasswordInput";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// The plain text fields. Set required to false to make a field optional
const textFields = [
  { name: "firstname", label: "First name", type: "text", required: true },
  { name: "lastname", label: "Last name", type: "text", required: true },
  { name: "username", label: "Username", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone", type: "text", required: true },
];

// The order of the fields on the screen. The first invalid one gets the focus
const fieldOrder = [
  "firstname",
  "lastname",
  "username",
  "email",
  "phone",
  "password",
  "confirmPassword",
  "city",
  "street",
];

const emptyForm = {
  firstname: "",
  lastname: "",
  username: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  city: "",
  street: "",
};

function AddUserForm() {
  const navigate = useNavigate();
  const { users, addUser } = useUsers();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({}); // { fieldName: "message" }

  // The streets of the selected city (an empty list until a city is chosen)
  const streets = locations.find((l) => l.city === form.city)?.streets ?? [];

  // Worked out on every render, not stored. True only after the user typed in the confirm box
  const passwordMismatch =
    form.confirmPassword !== "" && form.password !== form.confirmPassword;

  // Once the confirm box has text, the live check decides. Before that, show the stored message
  const confirmError = form.confirmPassword
    ? passwordMismatch
      ? "Passwords do not match."
      : ""
    : errors.confirmPassword;

  // Removes the error of one field
  const clearError = (name) => setErrors((prev) => ({ ...prev, [name]: "" }));

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    clearError(e.target.name); // the user is fixing it, so hide its message
  };

  // Another city means another street list, so the old street is cleared
  const handleCityChange = (city) => {
    setForm({ ...form, city, street: "" });
    clearError("city");
    clearError("street");
  };

  // Checks everything and returns { fieldName: "message" } (empty when all is fine)
  const validate = () => {
    const next = {};

    textFields.forEach(({ name, label, required }) => {
      if (required && !form[name].trim()) {
        next[name] = `${label} is required.`;
      }
    });

    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (
      form.username.trim() &&
      users.some(
        (u) => u.username.toLowerCase() === form.username.trim().toLowerCase()
      )
    ) {
      next.username = "This username is already taken.";
    }

    if (!form.password) {
      next.password = "Password is required.";
    }

    if (!form.confirmPassword) {
      next.confirmPassword = "Please confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    if (!form.city) next.city = "Please select a city.";
    if (!form.street) next.street = "Please select a street.";

    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const found = validate();
    setErrors(found);

    // Stop at the first invalid field and put the cursor there
    const firstInvalid = fieldOrder.find((name) => found[name]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    // confirmPassword is only for checking, it is not part of the user
    const userData = { ...form };
    delete userData.confirmPassword;

    addUser(userData);
    navigate("/users"); // go back to the list after adding
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-1">Add User</h1>
      <p className="text-sm text-muted mb-6">
        Fields marked with <span className="text-danger">*</span> are required.
      </p>

      {/* noValidate: the browser popups are off, we show our own messages */}
      <form
        noValidate
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-line p-6 space-y-5"
      >
        {/* Name, username, email, phone */}
        <div className="grid sm:grid-cols-2 gap-5">
          {textFields.map(({ name, label, type, required }) => (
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

        {/* Password + confirm password */}
        <div className="grid sm:grid-cols-2 gap-5">
          <FormField
            label="Password"
            htmlFor="password"
            required
            error={errors.password}
          >
            <PasswordInput
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className={errors.password ? inputErrorClass : inputClass}
              aria-invalid={!!errors.password}
              required
            />
          </FormField>

          <FormField
            label="Confirm password"
            htmlFor="confirmPassword"
            required
            error={confirmError}
          >
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              className={confirmError ? inputErrorClass : inputClass}
              aria-invalid={!!confirmError}
              required
            />
          </FormField>
        </div>

        {/* City: radio buttons. Click a city to select it, click it again to clear it */}
        <fieldset>
          <legend className="block text-sm font-medium mb-2">
            City
            <RequiredMark />
          </legend>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {locations.map(({ city }, index) => (
              <label
                key={city}
                className={`flex items-center gap-2 border rounded-lg px-4 py-3 cursor-pointer transition ${
                  form.city === city
                    ? "border-primary bg-primary/10"
                    : errors.city
                      ? "border-danger"
                      : "border-line hover:border-dark"
                }`}
              >
                <input
                  id={index === 0 ? "city" : undefined} // so the error can focus the first radio
                  type="radio"
                  name="city"
                  value={city}
                  checked={form.city === city}
                  onChange={() => handleCityChange(city)}
                  onClick={() => {
                    // A radio button cannot be unchecked by the browser,
                    // so clicking the selected city clears it ourselves
                    if (form.city === city) handleCityChange("");
                  }}
                  className="accent-primary"
                  required
                />
                <span className="font-medium">{city}</span>
              </label>
            ))}
          </div>

          {errors.city && (
            <p role="alert" className="mt-1 text-sm text-danger">
              {errors.city}
            </p>
          )}
          <p className="mt-2 text-xs text-muted">
            Click the selected city again to clear it.
          </p>
        </fieldset>

        {/* Street: a dropdown with the streets of the selected city */}
        <FormField
          label="Street / Area"
          htmlFor="street"
          required
          error={errors.street}
        >
          <select
            id="street"
            name="street"
            value={form.street}
            onChange={handleChange}
            disabled={!form.city}
            className={errors.street ? inputErrorClass : inputClass}
            aria-invalid={!!errors.street}
            required
          >
            <option value="">
              {form.city ? "Select a street" : "Select a city first"}
            </option>
            {streets.map((street) => (
              <option key={street} value={street}>
                {street}
              </option>
            ))}
          </select>
        </FormField>

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary hover:bg-primary-dark text-dark font-semibold px-6 py-2.5 rounded-lg transition"
          >
            Add User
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

export default AddUserForm;