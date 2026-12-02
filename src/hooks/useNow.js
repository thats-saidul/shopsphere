import { useEffect, useState } from "react";

// The current time, refreshed every `interval` ms.
// Used by order tracking so the status moves forward on its own.
function useNow(interval = 30000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(id); // stop the timer when the page closes
  }, [interval]);

  return now;
}

export default useNow;