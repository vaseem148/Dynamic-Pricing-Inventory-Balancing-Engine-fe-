import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '~/lib/cn';

type Props = {
  /** What stands on this shelf, for people who do not see it. */
  label: string;
  /** How many labels it has. The rails are drawn for all of them before the labels are. */
  count: number;
  /** The labels are there from the start, not only when somebody comes near. For the first shelf of a page. */
  eager?: boolean;
  children: () => ReactNode;
  className?: string;
};

/** Labels clipped into rails, row below row. A store has 300 of them, so a shelf is filled only when somebody comes near:
 *  until then its empty rails keep the place. The children are the `<li>` of the labels. */
export function Shelf({ label, count, eager = false, children, className }: Props) {
  const place = useRef<HTMLUListElement>(null);
  const [near, setNear] = useState(eager);
  useEffect(() => {
    const shelf = place.current;
    if (near || !shelf) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: '700px 0px' },
    );
    observer.observe(shelf);
    return () => {
      observer.disconnect();
    };
  }, [near]);
  return (
    <div className={cn('shelf', className)}>
      <ul
        ref={place}
        aria-label={label}
        className="shelf-rows"
        style={{ '--count': String(count) } as CSSProperties}
      >
        {near && children()}
      </ul>
    </div>
  );
}
