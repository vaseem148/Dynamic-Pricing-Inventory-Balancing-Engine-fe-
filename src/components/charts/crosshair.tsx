import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { pointIn, type Plot } from './frame';

/** The place of the nearest point. `places` are the x of the points, inside the margins, in order. */
export function nearest(places: readonly number[], x: number): number {
  let best = 0;
  places.forEach((place, at) => {
    if (Math.abs(place - x) < Math.abs((places[best] ?? 0) - x)) best = at;
  });
  return best;
}

/** Follows the pointer, a finger or the arrow keys from point to point. Spread `area` on a Catcher that lies above the marks. */
export function useCrosshair(count: number) {
  const [at, setAt] = useState<number | null>(null);
  const move = (step: number) => {
    setAt((now) => Math.min(count - 1, Math.max(0, now === null ? (step > 0 ? 0 : count - 1) : now + step)));
  };
  return {
    /** The number of the point, or null when nobody points at anything. */
    at: at === null || at >= count ? null : at,
    set: setAt,
    onKeyDown: (event: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[event.key];
      if (step) move(step);
      else if (event.key === 'Home') setAt(0);
      else if (event.key === 'End') setAt(count - 1);
      else if (event.key === 'Escape') setAt(null);
      else return;
      event.preventDefault();
    },
  };
}

type CatcherProps = {
  plot: Plot;
  places: readonly number[];
  crosshair: ReturnType<typeof useCrosshair>;
  /** "Look at single weeks with the arrow keys" */
  label: string;
};

/** The invisible sheet above the marks that catches the pointer, larger than any mark. */
export function Catcher({ plot, places, crosshair, label }: CatcherProps) {
  const follow = (event: PointerEvent<SVGRectElement>) => {
    crosshair.set(nearest(places, pointIn(event, plot.margin).x));
  };
  const x = crosshair.at === null ? undefined : places[crosshair.at];
  return (
    <>
      {x !== undefined && (
        <line
          aria-hidden
          x1={x}
          x2={x}
          y2={plot.inner.height}
          stroke="var(--ink)"
          strokeWidth={1}
          pointerEvents="none"
        />
      )}
      <rect
        role="slider"
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={places.length}
        aria-valuenow={(crosshair.at ?? 0) + 1}
        tabIndex={0}
        width={plot.inner.width}
        height={plot.inner.height}
        fill="transparent"
        className="outline-offset-4"
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') crosshair.set(null);
        }}
        onKeyDown={crosshair.onKeyDown}
        onBlur={() => {
          crosshair.set(null);
        }}
      />
    </>
  );
}
