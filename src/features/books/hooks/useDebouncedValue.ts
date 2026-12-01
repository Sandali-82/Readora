import { useEffect, useState } from 'react';

// Returns the value only after it has stayed the same for `delayMs`.
// A change that comes before the delay ends restarts the timer, so fast typing gives only one update.
export function useDebouncedValue<T>(value: T, delayMs = 400): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}