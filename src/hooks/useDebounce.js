import { useEffect, useState } from "react";

// Returns a copy of `value` that only updates after `delay` ms without changes
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    // Start a timer. When the timer ends, update the debounced value
    const timer = setTimeout(() => setDebounced(value), delay);

    // If `value` changes before the timer ends, cancel the old timer
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export default useDebounce;