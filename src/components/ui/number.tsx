import { cn } from '~/lib/cn';
import { useChange, useMoney } from '~/lib/money';
import { useNumberFormat } from '~/i18n';

type MoneyProps = {
  fils: number;
  /** `sum`: AED 12,345. `price`: AED 12.95. `short`: AED 12K, for narrow places. */
  as?: 'sum' | 'price' | 'short';
  className?: string;
};

/** Money in a sentence, a table or a panel. For a price as the shelf shows it, use PriceTag. */
export function Money({ fils, as = 'sum', className }: MoneyProps) {
  const money = useMoney();
  return <bdi className={cn('num whitespace-nowrap', className)}>{money[as](fils)}</bdi>;
}

type SignedProps = {
  value: number;
  /** `percent`: 4.2 means 4.2 %. `fils`: a sum of money. */
  unit: 'percent' | 'fils' | 'number';
  /** Which way is better? It gives the colour; `none` for what is neither, such as a price. */
  goodWhen?: 'up' | 'down' | 'none';
  digits?: number;
  /** Without the small triangle, for columns full of numbers. */
  quiet?: boolean;
  className?: string;
};

/** A difference: its sign, a triangle that points the same way, and a colour that says whether that is good. */
export function Signed({ value, unit, goodWhen = 'up', digits, quiet = false, className }: SignedProps) {
  const places = digits ?? (unit === 'percent' ? 1 : 0);
  const money = useMoney();
  const percent = useChange(places);
  const number = useNumberFormat({ signDisplay: 'exceptZero', maximumFractionDigits: places });
  const way = Math.sign(Math.round((unit === 'fils' ? value / 100 : value) * 10 ** places));
  const good = goodWhen === 'none' || way === 0 ? null : way > 0 === (goodWhen === 'up');
  const text =
    unit === 'fils'
      ? money.gain(value)
      : unit === 'percent'
        ? percent(value)
        : number.format(value).replace('-', '\u2212');
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 num font-semibold whitespace-nowrap',
        good === true && 'text-gain',
        good === false && 'text-loss',
        className,
      )}
    >
      {!quiet && way !== 0 && (
        <svg aria-hidden viewBox="0 0 10 8" className={cn('size-[0.6em] shrink-0', way < 0 && 'rotate-180')}>
          <path d="M5 0 10 8H0z" fill="currentColor" />
        </svg>
      )}
      <bdi>{text}</bdi>
    </span>
  );
}
