import { type RefObject, useEffect, useState } from 'react';

/** Where the list begins on the page. It moves when the lines above it break differently. */
export function useDistanceFromTop(box: RefObject<HTMLElement | null>): number {
  const [above, setAbove] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      // Behind something that is open on a phone the list has no place.
      if (box.current?.offsetParent)
        setAbove(Math.round(box.current.getBoundingClientRect().top + window.scrollY));
    });
    observer.observe(document.body);
    return () => {
      observer.disconnect();
    };
  }, [box]);
  return above;
}
