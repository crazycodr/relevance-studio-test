import { useEffect, useState } from 'react';

/** The value, once it has stopped changing for the delay: a burst of changes gives one update. */
export function useDebouncedValue<Value>(value: Value, delayInMilliseconds: number): Value {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedValue(value);
    }, delayInMilliseconds);
    return () => {
      clearTimeout(timeout);
    };
  }, [value, delayInMilliseconds]);
  return debouncedValue;
}
