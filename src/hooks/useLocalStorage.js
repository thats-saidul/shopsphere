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
    try {
      if (value === null) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      // Most likely the storage is full (about 5 MB per site).
      // Do not crash the whole app, the value just stays in memory.
      console.error(`Could not save "${key}" to localStorage:`, error);
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;