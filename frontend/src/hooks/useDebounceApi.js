import { useEffect, useState } from "react";

export function useDebounce(value, delay = 500) {
  const [debouncedValued, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timerId);
    };
  }, [value, delay]);

  return debouncedValued;
}
