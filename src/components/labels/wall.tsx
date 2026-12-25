import { cn } from '~/lib/cn';

type Props = { labels: number; waiting: number; silent: number; className?: string };

const COLUMNS = 25;
const WIDTH = 9;
const HEIGHT = 4.6;
const GAP = 1.5;

/** The squares from one number to another, row by row, as one path. */
function fields(from: number, to: number): string {
  let path = '';
  for (let at = from; at < to; at += 1) {
    const x = GAP + (at % COLUMNS) * (WIDTH + GAP);
    const y = GAP + Math.floor(at / COLUMNS) * (HEIGHT + GAP);
    path += `M${x.toFixed(1)} ${y.toFixed(1)}h${String(WIDTH)}v${String(HEIGHT)}h-${String(WIDTH)}z`;
  }
  return path;
}

/** All labels of a store as small fields on their rails: the ones that need somebody come first. */
export function Wall({ labels, waiting, silent, className }: Props) {
  const rows = Math.ceil(labels / COLUMNS);
  const width = COLUMNS * (WIDTH + GAP) + GAP;
  const height = rows * (HEIGHT + GAP) + GAP;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width.toFixed(1)} ${height.toFixed(1)}`}
      className={cn('block w-full rounded-[3px] bg-rail', className)}
    >
      <path d={fields(silent + waiting, labels)} className="fill-card dark:fill-[#8b97a3]" />
      <path d={fields(silent, silent + waiting)} fill="var(--tag)" />
      <path d={fields(0, silent)} fill="var(--loss)" />
    </svg>
  );
}
