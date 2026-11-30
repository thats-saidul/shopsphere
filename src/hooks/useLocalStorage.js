import { useEffect, useState } from "react";

// Works like useState, but the value is also saved in localStorage.
// Pass null as the initial value to mean "nothing saved yet".
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue; // broken JSON → ignore it
    }
  });

  // Save every change. null means "nothing", so remove the key
  useEffect(() => {
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;