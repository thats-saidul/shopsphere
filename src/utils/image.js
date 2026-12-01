// ---------- Validation (used by the profile photo and the product image) ----------

export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
];

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

// Returns an error message, or "" when the file is fine
export const validateImageFile = (file) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a PNG, JPG, WEBP or GIF image.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "This image is too large. The maximum size is 5 MB.";
  }
  return "";
};

// ---------- Resize ----------

// Reads an image file, shrinks it so the longest side is at most `maxSize` px,
// and returns a small JPEG data URL (safe to keep in localStorage).
//   square: true  → crops the biggest centered square first (good for avatars)
export const resizeImage = (
  file,
  { maxSize = 256, quality = 0.85, square = false } = {}
) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("This file is not a valid image."));
      img.onload = () => {
        // The part of the image to use: all of it, or a centered square
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (!sw || !sh) {
          reject(new Error("This image has no size."));
          return;
        }

        if (square) {
          const side = Math.min(sw, sh);
          sx = (sw - side) / 2;
          sy = (sh - side) / 2;
          sw = side;
          sh = side;
        }

        // Shrink (never enlarge) so the longest side is at most maxSize
        const scale = Math.min(1, maxSize / Math.max(sw, sh));
        const width = Math.round(sw * scale);
        const height = Math.round(sh * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        // JPEG has no transparency, so paint a white background first
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });