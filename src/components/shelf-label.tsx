import { RefreshCw, WifiOff } from 'lucide-react';
import { useEffect, useEffectEvent, useState, type CSSProperties } from 'react';
import { useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { Barcode } from './barcode';
import { DirhamSign } from './dirham-sign';
import { priceParts } from './price-tag';

export type LabelFace = {
  /** VAT included, in fils. */
  fils: number;
  /** What it cost before, struck through. */
  wasFils?: number | undefined;
  /** `tag`: a yellow price, for what is new or proposed. `mark`: a red one, for packs that go off soon. */
  look?: 'plain' | 'tag' | 'mark' | undefined;
  /** 30 means 30 % off. Only with `mark`. */
  percentOff?: number | undefined;
  /** The packs that go off soon have a red sticker with a price of their own; the others keep the full one. */
  sticker?: { percentOff: number; fils: number } | undefined;
};

type Props = LabelFace & {
  productId: number;
  /** In the language of the page. */
  name: string;
  /** Brand and size: "Sahra · 5 kg". */
  detail?: string | undefined;
  /** The small line that the law asks for: "6.99 / kg". */
  perUnit?: string | undefined;
  /** `waiting`: the new price is on its way. `silent`: the label does not answer and shows the old price. */
  state?: 'right' | 'waiting' | 'silent' | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
};

/** How long the refresh of the e-paper takes, and when the new picture is there (see `epaper-refresh` in app.css). */
const SETTLED_MS = 780;
const DRAWN_MS = 365;

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** What the screen shows. A new face does not simply replace the old one: the e-paper turns black and white first. */
function useEpaper(face: LabelFace) {
  const key = `${String(face.fils)}|${String(face.wasFils)}|${String(face.look)}|${String(face.percentOff)}|${String(face.sticker?.fils)}`;
  const [drawn, setDrawn] = useState({ key, face });
  const [refreshing, setRefreshing] = useState<string | null>(null);
  if (drawn.key !== key && refreshing !== key) setRefreshing(key);
  const draw = useEffectEvent(() => {
    setDrawn({ key, face });
  });
  useEffect(() => {
    if (refreshing === null) return;
    const wait = calm() ? 0 : 1;
    const swap = setTimeout(draw, DRAWN_MS * wait);
    const settle = setTimeout(() => {
      setRefreshing(null);
    }, SETTLED_MS * wait);
    return () => {
      clearTimeout(swap);
      clearTimeout(settle);
    };
  }, [refreshing]);
  return { face: drawn.face, refreshing: refreshing !== null };
}

const bare = (fils: number) => `${priceParts(fils).major}.${priceParts(fils).minor}`;

/** The size of the dirhams by the number of their digits, in hundredths of the width of the label. */
const DIGITS = [32, 32, 29, 21, 16] as const;

/** An electronic shelf label. It takes the width it is given and scales everything with it. */
export function ShelfLabel({
  productId,
  name,
  detail,
  perUnit,
  state = 'right',
  className,
  style,
  ...next
}: Props) {
  const t = useT();
  const { face, refreshing } = useEpaper(next);
  const { fils, wasFils, look = 'plain', percentOff, sticker } = face;
  const { major, minor } = priceParts(fils);
  const room = sticker ? 0.8 : wasFils === undefined ? 1 : 0.94;
  const size = (DIGITS[Math.min(major.length, DIGITS.length - 1)] ?? 16) * room;
  return (
    <div className={cn('esl w-full', className)} style={style} data-state={state}>
      <div className="esl-case" />
      <div className="esl-screen grid grid-cols-[minmax(0,1fr)_auto]" data-refreshing={refreshing}>
        <div className="flex min-w-0 flex-col px-[3cqi] pt-[2.2cqi] pb-[1.8cqi]">
          <p className="line-clamp-2 text-[5.3cqi] leading-[1.12] font-[750] text-balance [font-stretch:86%] [[lang=ar]_&]:-mb-[0.8cqi] [[lang=ar]_&]:pb-[1.2cqi] [[lang=ar]_&]:text-[5.6cqi] [[lang=ar]_&]:leading-[1.36]">
            {name}
          </p>
          {detail && (
            <p className="mt-[0.7cqi] truncate text-[3.9cqi] leading-tight [font-stretch:86%]">{detail}</p>
          )}
          {/* The blank modules beside the bars lie in the margin of the paper, so that the bars stand under the name. */}
          <div className="-ms-[2.95cqi] mt-auto flex items-end">
            <span className="grid min-w-0 gap-[0.6cqi]" dir="ltr">
              <Barcode productId={productId} className="h-[7cqi] w-[26cqi]" />
              <span
                aria-hidden
                className="ps-[3cqi] text-[2.6cqi] leading-none tracking-[0.12em] tabular-nums"
              >
                {String(productId).padStart(6, '0')}
              </span>
            </span>
          </div>
        </div>
        <div
          className={cn(
            'flex min-w-[42cqi] flex-col',
            look === 'plain' && 'border-s-[0.4cqi] border-current',
          )}
        >
          <div
            className={cn(
              'flex min-h-0 flex-1 flex-col items-end justify-between px-[2.6cqi] pt-[2.4cqi] pb-[1.8cqi]',
              look === 'tag' && 'bg-[#ffd60a]',
              look === 'mark' && 'bg-[#c8102e] text-white',
            )}
          >
            {(wasFils !== undefined || percentOff) && (
              <p className="flex w-full items-baseline justify-between gap-[2cqi] text-[4cqi] leading-none font-semibold [font-stretch:80%]">
                <span dir="ltr">
                  {wasFils !== undefined && <s className="decoration-[0.4cqi]">{bare(wasFils)}</s>}
                </span>
                {percentOff ? (
                  <span dir="ltr" className="text-[5.4cqi] font-extrabold">
                    −{percentOff}%
                  </span>
                ) : null}
              </p>
            )}
            <p
              dir="ltr"
              className="esl-price my-auto flex items-start"
              style={{ fontSize: `${String(size)}cqi` }}
            >
              <span className="sr-only">{`AED ${major}.${minor}`}</span>
              <DirhamSign className="me-[0.9cqi] mt-[0.02em] h-[5.4cqi]!" />
              <span aria-hidden>{major}</span>
              <span aria-hidden className="ms-[0.5cqi] text-[0.46em] leading-[0.86] tracking-normal">
                {minor}
              </span>
            </p>
            {perUnit && !sticker && (
              <p className="text-[3.7cqi] leading-none font-semibold [font-stretch:86%]">{perUnit}</p>
            )}
          </div>
          {sticker && (
            <p className="flex items-center justify-between gap-[2cqi] bg-[#c8102e] px-[2.6cqi] py-[1.7cqi] leading-none font-extrabold text-white [font-stretch:78%]">
              <span dir="ltr" className="text-[5cqi]">
                −{sticker.percentOff}%
              </span>
              <span dir="ltr" className="text-[7.4cqi]">
                {bare(sticker.fils)}
              </span>
            </p>
          )}
        </div>
      </div>
      {state !== 'right' && (
        <span
          className={cn(
            'absolute -end-1.5 -top-1.5 grid size-6 place-items-center rounded-full ring-2 ring-card',
            state === 'silent' ? 'bg-loss text-card' : 'bg-ink text-card',
          )}
        >
          <span className="sr-only">
            {t(state === 'silent' ? 'labels.state.silent' : 'labels.state.waiting')}
          </span>
          {state === 'silent' ? (
            <WifiOff aria-hidden className="size-3.5" />
          ) : (
            <RefreshCw aria-hidden className="size-3.5 animate-spin [animation-duration:2.4s]" />
          )}
        </span>
      )}
    </div>
  );
}
