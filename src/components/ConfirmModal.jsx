import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  onConfirm,
  onCancel,
}) {
  // Close the modal when Esc is pressed
  useEffect(() => {
    if (!open) return;

    const handleKey = (e) => {
      if (e.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  // Show nothing when the modal is not open
  if (!open) return null;

  return (
    // Dark backdrop: clicking here closes the modal
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      {/* Modal box: clicking inside does not close it */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl"
      >
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-full shrink-0 ${
              danger ? "bg-danger/10 text-danger" : "bg-primary/20 text-dark dark:text-primary"
            }`}
          >
            <AlertTriangle size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-lg">{title}</h2>
            <p className="mt-1 text-sm text-muted">{message}</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="border border-line hover:border-dark px-4 py-2 rounded-lg font-medium transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg font-semibold transition ${
              danger
                ? "bg-danger text-white hover:opacity-90"
                : "bg-dark text-white hover:bg-dark-soft"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;