import type { ReactNode } from 'react';
import { useT } from '~/i18n';

/** Why a plain comparison of prices and sales goes wrong, in three small drawings. They are sketches and say so: no
 *  number in them comes from the market. */
export function Trap() {
  const t = useT();
  const steps: { key: 'one' | 'two' | 'three'; drawing: ReactNode }[] = [
    { key: 'one', drawing: <Before /> },
    { key: 'two', drawing: <Wrong /> },
    { key: 'three', drawing: <Right /> },
  ];
  return (
    <ol className="grid content-start gap-5">
      {steps.map(({ key, drawing }, at) => (
        <li
          key={key}
          className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-5 sm:grid-cols-[10rem_minmax(0,1fr)]"
        >
          <span className="rounded-md bg-ground p-2" aria-hidden>
            {drawing}
          </span>
          <div className="grid gap-1">
            <h3 className="text-base">
              <span className="me-2 num text-soft">{at + 1}</span>
              {t(`truth.trap.${key}`)}
            </h3>
            <p className="text-soft">{t(`truth.trap.${key}Why`)}</p>
          </div>
        </li>
      ))}
      <li className="text-sm text-soft">{t('truth.trap.sketch')}</li>
    </ol>
  );
}

const line = { fill: 'none', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Before an event both go up: what people want, and the price. */
const Before = () => (
  <svg viewBox="0 0 160 90" className="block w-full">
    <rect x="70" y="6" width="46" height="74" rx="4" fill="var(--tag-soft)" />
    <path {...line} d="M8 66 40 65 66 60 84 26 104 22 122 54 152 58" stroke="var(--series-1)" />
    <path {...line} d="M8 44 64 44 64 32 118 32 118 44 152 44" stroke="var(--ink)" strokeLinecap="butt" />
    <line x1="8" x2="152" y1="82" y2="82" stroke="var(--field)" />
  </svg>
);

/** Who only compares the two sees dearer weeks with more sales. */
const Wrong = () => (
  <svg viewBox="0 0 160 90" className="block w-full">
    <path d="M14 8V80H152" fill="none" stroke="var(--field)" />
    {[
      [34, 62],
      [46, 56],
      [56, 64],
      [66, 54],
      [104, 34],
      [116, 26],
      [126, 36],
      [136, 24],
    ].map(([cx, cy]) => (
      <circle key={cx} cx={cx} cy={cy} r="4.5" fill="var(--series-1)" />
    ))}
    <path {...line} d="M24 68 146 20" stroke="var(--loss)" strokeDasharray="7 7" />
  </svg>
);

/** Within the same week, against the product beside it: dearer means less. */
const Right = () => (
  <svg viewBox="0 0 160 90" className="block w-full">
    <path d="M14 8V80H152" fill="none" stroke="var(--field)" />
    {[
      [32, 18],
      [48, 28],
      [62, 30],
      [78, 42],
      [94, 46],
      [110, 58],
      [126, 62],
      [140, 70],
    ].map(([cx, cy]) => (
      <circle key={cx} cx={cx} cy={cy} r="4.5" fill="var(--series-1)" />
    ))}
    <path {...line} strokeWidth={6} d="M24 14 148 76" stroke="var(--ours-edge)" />
    <path {...line} d="M24 14 148 76" stroke="var(--ours-core)" />
  </svg>
);
