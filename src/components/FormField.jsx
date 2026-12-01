// The red * shown next to the label of a required field
export function RequiredMark() {
  return (
    <span className="text-danger ml-0.5" aria-hidden="true">
      *
    </span>
  );
}

// label (+ red *) → the input (children) → the error message right below it
function FormField({ label, htmlFor, required = false, error, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium mb-1">
        {label}
        {required && <RequiredMark />}
      </label>

      {children}

      {error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;