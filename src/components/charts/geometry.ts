/** The sums behind the charts of fresh goods, experiments, the laboratory, the truth and the calendar. No React and no
 *  pixels that are not asked for, so every rule here has a test. */

export type Span = { value: number; low: number; high: number };

/** The ends of an axis that has to show all of `values` with a little air, and `always` whatever they are. */
export function domainOf(
  values: readonly number[],
  always: readonly number[] = [0],
  air = 0.06,
): [number, number] {
  const all = [...values, ...always].filter(Number.isFinite);
  if (all.length === 0) return [0, 1];
  const low = Math.min(...all);
  const high = Math.max(...all);
  if (low === high) return [low - 1, high + 1];
  const room = (high - low) * air;
  // An axis that begins at zero stands on it: air below zero would look like something negative.
  return [low === 0 ? 0 : low - room, high === 0 ? 0 : high + room];
}

// ---------------------------------------------------------------- experiments

export type FunnelPoint = {
  day: number;
  effect_fils: number;
  low_fils: number;
  high_fils: number;
  single_low_fils: number;
  single_high_fils: number;
};

/** The first days of an experiment know almost nothing: their ranges are so wide that everything after them would
 *  become a flat line. The axis fits the range of the fifth day (or the last one, before that), and the first days run
 *  out of the picture, which is what a funnel looks like. */
export function funnelDomain(points: readonly FunnelPoint[], always: readonly number[]): [number, number] {
  const from = points.length > 5 ? 4 : Math.max(points.length - 1, 0);
  const seen = points.slice(from).flatMap((point) => [point.low_fils, point.high_fils]);
  return domainOf([...seen, ...points.map((point) => point.effect_fils)], [0, ...always], 0.08);
}

/** The first day after which the range has left zero for good, or null. */
export function clearSince(points: readonly FunnelPoint[]): number | null {
  let since: number | null = null;
  for (const point of points) {
    const clear = point.low_fils > 0 || point.high_fils < 0;
    if (!clear) since = null;
    else since ??= point.day;
  }
  return since;
}

/** Days on which somebody who trusts a single look would have cried out, though the honest range still held zero. */
export function falseAlarms(points: readonly FunnelPoint[]): number[] {
  return points
    .filter((point) => point.single_low_fils > 0 || point.single_high_fils < 0)
    .filter((point) => point.low_fils <= 0 && point.high_fils >= 0)
    .map((point) => point.day);
}

// ---------------------------------------------------------------- truth against guess

export type Guess = { guess: Span; truth: number };

export const holds = ({ guess, truth }: Guess) => guess.low <= truth && truth <= guess.high;

/** Many short lines or dots as one path: 1,200 elements would make every movement of the pointer slow. */
export function bars(
  points: readonly Guess[],
  x: (value: number) => number,
  y: (value: number) => number,
): string {
  return points.map(({ guess, truth }) => `M${f(x(truth))} ${f(y(guess.low))}V${f(y(guess.high))}`).join('');
}

/** Lines without length: with round ends they are dots as large as the stroke is wide. */
export function dots(
  points: readonly Guess[],
  x: (value: number) => number,
  y: (value: number) => number,
): string {
  return points.map(({ guess, truth }) => `M${f(x(truth))} ${f(y(guess.value))}h0`).join('');
}

const f = (value: number) => value.toFixed(1);

/** The point nearest to the pointer, not farther than `reach` pixels: nobody can hit a dot of five pixels. */
export function nearest<Point>(
  points: readonly Point[],
  at: { x: number; y: number },
  place: (point: Point) => { x: number; y: number },
  reach = 28,
): Point | null {
  let best: Point | null = null;
  let least = reach * reach;
  for (const point of points) {
    const { x, y } = place(point);
    const far = (x - at.x) ** 2 + (y - at.y) ** 2;
    if (far <= least) {
      least = far;
      best = point;
    }
  }
  return best;
}

// ---------------------------------------------------------------- the calendar

const DAY_MS = 86_400_000;
/** Days since 1970 of a plain date such as "2027-02-08". */
export const dayNumber = (date: string) => Math.round(Date.parse(`${date}T00:00:00Z`) / DAY_MS);
export const dateOf = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** Puts what overlaps below each other. Each thing goes into the first row where it has room, so a short thing never
 *  hides behind a long one. `least` is how many days a thing takes at least, because its name needs room too. */
export function lanes<Thing extends { starts: string; ends: string }>(
  things: readonly Thing[],
  least: (thing: Thing) => number = () => 1,
): { thing: Thing; lane: number }[] {
  const free: number[] = []; // the first free day of each row
  return [...things]
    .sort((a, b) => dayNumber(a.starts) - dayNumber(b.starts) || dayNumber(b.ends) - dayNumber(a.ends))
    .map((thing) => {
      const from = dayNumber(thing.starts);
      const until = Math.max(dayNumber(thing.ends) + 1, from + least(thing));
      const found = free.findIndex((day) => day <= from);
      const lane = found === -1 ? free.length : found;
      free[lane] = until;
      return { thing, lane };
    });
}

/** The first days of the months between two dates, both included. */
export function monthStarts(from: string, to: string): string[] {
  const out: string[] = [];
  let [year = 0, month = 1] = from.split('-').map(Number);
  if (!from.endsWith('-01')) month += 1;
  for (;;) {
    if (month > 12) {
      month = 1;
      year += 1;
    }
    const start = `${String(year)}-${String(month).padStart(2, '0')}-01`;
    if (start > to) return out;
    out.push(start);
    month += 1;
  }
}

// ---------------------------------------------------------------- the staircase

export type Stair = { percent_off: number; price_fils: number; sold: number; left: number };
export type StairBox = { x: number; width: number; y: number; opened: number; sold: number; left: number };

/** One box for each day: the height of its price, and what happens to the packs that lie there in the morning. */
export function stairs(
  units: number,
  steps: readonly Stair[],
  slot: (at: number) => { x: number; width: number },
  y: (fils: number) => number,
): StairBox[] {
  let opened = units;
  return steps.map((step, at) => {
    const box = { ...slot(at), y: y(step.price_fils), opened, sold: step.sold, left: step.left };
    opened = step.left;
    return box;
  });
}

/** The line along the stairs: a tread for each day, a riser where the price falls. It starts at the full price. */
export function stairPath(boxes: readonly StairBox[], fullY: number): string {
  const [first] = boxes;
  if (!first) return '';
  let path = `M${f(first.x)} ${f(fullY)}V${f(first.y)}`;
  boxes.forEach((box, at) => {
    const next = boxes[at + 1];
    path += `H${f(next ? next.x : box.x + box.width)}`;
    if (next) path += `V${f(next.y)}`;
  });
  return path;
}

/** Pictures run from left to right in both languages, but “60 dirhams” in Arabic letters still begins at its right end. Every
 *  Arabic text that is written into an SVG goes through here (a Unicode isolate from right to left around it). The browser
 *  places the first sign of a text by itself, which would tear “19” apart, so an invisible one (U+200F) goes first. */
export const readable = (text: string) => (/[\u0600-\u06ff]/.test(text) ? `\u2067\u200f${text}\u2069` : text);
