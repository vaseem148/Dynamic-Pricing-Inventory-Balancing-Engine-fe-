import { useEffect, useRef, useState } from 'react';

/** Whether a part of the page can be seen. `undefined` until the browser has said so for the first time. */
export function useInView<E extends Element>() {
  const ref = useRef<E>(null);
  const [seen, setSeen] = useState<boolean>();
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') return;
    const eye = new IntersectionObserver(([entry]) => {
      if (entry) setSeen(entry.isIntersecting);
    });
    eye.observe(ref.current);
    return () => {
      eye.disconnect();
    };
  }, []);
  return [ref, seen] as const;
}
