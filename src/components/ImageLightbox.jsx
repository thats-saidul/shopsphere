import { useEffect } from "react";
import { X } from "lucide-react";

// Shows a picture full size on a dark backdrop
function ImageLightbox({ open, src, alt = "", onClose }) {
  useEffect(() => {
    if (!open) return;

    // Close with the Esc key
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    // Stop the page behind from scrolling while the picture is open
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow; // put it back
    };
  }, [open, onClose]);

  if (!open || !src) return null;

  return (
    // Dark backdrop: clicking here closes the viewer
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
      >
        <X size={24} />
      </button>

      {/* Clicking the picture itself does not close the viewer */}
      <img
        src={src}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
      />
    </div>
  );
}

export default ImageLightbox;