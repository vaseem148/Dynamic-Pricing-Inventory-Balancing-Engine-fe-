import { cn } from '~/lib/cn';
import { DirhamSign } from './dirham-sign';

type Props = {
  /** Price on the shelf, VAT included, in fils. */
  fils: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** `plain` has no ground: today's price. `tag` is what Thaman proposes. `mark` is marked down. */
  tone?: 'plain' | 'paper' | 'tag' | 'mark';
  /** Not the price any more. */
  struck?: boolean;
  className?: string;
};

const sizes = { sm: 'text-xl', md: 'text-[1.75rem]', lg: 'text-5xl', xl: 'text-7xl' } as const;
const tones = {
  plain: 'px-0! text-ink',
  paper: 'bg-paper text-paper-ink ring-1 ring-black/15 ring-inset',
  tag: 'bg-tag text-on-tag',
  mark: 'bg-mark-fill text-on-mark',
} as const;

/** Dirhams and fils of a price, as the labels write them. */
export function priceParts(fils: number) {
  return {
    major: Math.trunc(fils / 100).toLocaleString('en-AE'),
    minor: String(fils % 100).padStart(2, '0'),
  };
}

/** A price as the shelf shows it: big dirhams, small raised fils. Numbers read left to right in Arabic too, so the tag
 *  keeps its own direction. */
export function PriceTag({ fils, size = 'md', tone = 'paper', struck = false, className }: Props) {
  const { major, minor } = priceParts(fils);
  return (
    <span
      dir="ltr"
      className={cn(
        'price-tag relative inline-flex items-start whitespace-nowrap',
        sizes[size],
        tones[tone],
        struck && (tone === 'plain' ? 'text-soft' : 'text-paper-ink/65'),
        struck &&
          'after:absolute after:inset-x-0 after:top-1/2 after:h-[0.07em] after:-rotate-6 after:bg-current after:content-[""]',
        className,
      )}
    >
      <span className="sr-only">{`AED ${major}.${minor}`}</span>
      <DirhamSign className="price-tag-unit" />
      <span aria-hidden>{major}</span>
      <span aria-hidden className="price-tag-minor">
        {minor}
      </span>
    </span>
  );
}
