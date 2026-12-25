import { useEffect, useState } from 'react';

/** The value once it has rested for so many milliseconds: for questions that follow a slider or a search. */
export function useSettled<Value extends string | number | boolean>(value: Value, ms: number): Value {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettled(value);
    }, ms);
    return () => {
      window.clearTimeout(timer);
    };
  }, [value, ms]);
  return settled;
}
