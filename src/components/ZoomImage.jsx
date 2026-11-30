import { useState } from "react";

function ZoomImage({ src, alt }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  // Calculate where the mouse is inside the box, in percent
  const handleMouseMove = (e) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div
      onMouseEnter={(e) => {
        handleMouseMove(e);
        setZoom(true);
      }}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={handleMouseMove}
     className="h-72 md:h-96 overflow-hidden border border-line rounded-xl cursor-zoom-in bg-photo"
    >
      <img
        src={src}
        alt={alt}
        style={{
          transformOrigin: origin,
          transform: zoom ? "scale(2.5)" : "scale(1)",
        }}
        className="w-full h-full object-contain p-6 transition-transform duration-200"
      />
    </div>
  );
}

export default ZoomImage;