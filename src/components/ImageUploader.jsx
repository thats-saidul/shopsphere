import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import toast from "react-hot-toast";
import {
  ALLOWED_IMAGE_TYPES,
  resizeImage,
  validateImageFile,
} from "../utils/image";

const inputClass =
  "w-full border border-line rounded-lg px-3 py-2.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30";

// A picture field: click or drag & drop a file, or paste an image link.
// value: the image (a web link or an uploaded data URL), onChange(newValue)
function ImageUploader({ value, onChange }) {
  const fileInputRef = useRef(null); // the hidden <input type="file">
  const [dragging, setDragging] = useState(false); // is a file over the drop zone?
  const [busy, setBusy] = useState(false); // is the picture being processed?

  // Uploaded files are data URLs, web links start with http
  const isUploaded = value.startsWith("data:");

  const processFile = async (file) => {
    if (!file) return;

    const problem = validateImageFile(file);
    if (problem) {
      toast.error(problem);
      return;
    }

    setBusy(true);
    try {
      const image = await resizeImage(file, { maxSize: 700, quality: 0.8 });
      onChange(image);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  // File chosen with the file picker
  const handleSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so choosing the same file again still triggers onChange
    processFile(file);
  };

  // File dropped on the drop zone
  const handleDrop = (e) => {
    e.preventDefault(); // otherwise the browser opens the picture in the tab
    setDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const openPicker = () => fileInputRef.current.click();

  return (
    <div className="space-y-3">
      {/* The real file input stays hidden; the drop zone and buttons open it */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={handleSelect}
        className="hidden"
      />

      {value ? (
        // There is a picture: show a preview with Replace / Remove
        <div className="flex items-center gap-4">
          <div className="h-32 w-32 shrink-0 border border-line rounded-lg p-2 flex items-center justify-center bg-photo">
            <img
              src={value}
              alt="Preview"
              className="max-h-full object-contain"
            />
          </div>

          <div className="space-y-2 text-sm">
            <p className="text-muted">
              {busy
                ? "Processing image..."
                : isUploaded
                  ? "Uploaded image"
                  : "Image from a web link"}
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={openPicker}
                disabled={busy}
                className="font-medium text-primary-dark hover:underline disabled:opacity-60"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                disabled={busy}
                className="font-medium text-danger hover:underline disabled:opacity-60"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        // No picture yet: show the drop zone
        <div
          role="button"
          tabIndex={0}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault(); // required, otherwise drop does not work
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl px-4 py-8 text-center cursor-pointer transition ${
            dragging
              ? "border-primary bg-primary/10"
              : "border-line hover:border-primary"
          }`}
        >
          <ImagePlus size={28} className="mx-auto text-muted" />
          <p className="mt-2 text-sm font-medium">
            {busy
              ? "Processing image..."
              : "Drag & drop an image here, or click to browse"}
          </p>
          <p className="mt-1 text-xs text-muted">
            PNG, JPG, WEBP or GIF, up to 5 MB
          </p>
        </div>
      )}

      {/* Or paste a link. An uploaded image is not shown here (it is a very long text) */}
      <div>
        <label className="block text-xs text-muted mb-1">
          Or paste an image URL
        </label>
        <input
          type="url"
          value={isUploaded ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          className={inputClass}
        />
      </div>
    </div>
  );
}

export default ImageUploader;