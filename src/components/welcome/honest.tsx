import { ParentSize } from '@visx/responsive';
import { scaleLinear } from '@visx/scale';
import { ArrowUpRight } from 'lucide-react';
import { useT } from '~/i18n';
import { useShare } from '~/lib/money';
import { truth } from './samples';

const ACCOUNT = 'https://github.com/vaseem148';
const CODE = {
  api: `${ACCOUNT}/Dynamic-Pricing-Inventory-Balancing-Engine-be-`,
  web: `${ACCOUNT}/Dynamic-Pricing-Inventory-Balancing-Engine-fe-`,
} as const;

/** The truth is known here: guesses beside it, and how many of their ranges hold it. */
export function Checked() {
  const t = useT();
  const share = useShare();
  return (
    <section className="grid items-center gap-x-14 gap-y-8 sm:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,24rem)]">
      <div className="grid gap-4 sm:max-lg:col-span-2">
        <h2 className="max-w-[24ch] text-3xl sm:text-4xl">{t('welcome.truth')}</h2>
        <p className="max-w-[60ch] text-base text-soft">
          {t('welcome.truth.text', { count: truth.guesses })}
        </p>
      </div>
      <p className="grid gap-4">
        <span className="text-[8.5rem] figure sm:text-[10rem]">{share(truth.covered)}</span>
        <span className="max-w-[24ch] text-base font-medium">{t('welcome.truth.aim')}</span>
      </p>
      <Cloud label={t('welcome.truth.picture', { count: truth.points.length })} />
    </section>
  );
}

function Cloud({ label }: { label: string }) {
  const t = useT();
  const all = truth.points.flat();
  const domain = [Math.min(...all) - 0.1, Math.max(...all) + 0.1];
  return (
    <div dir="ltr" className="aspect-square w-full max-w-[26rem] justify-self-center">
      <ParentSize debounceTime={20} initialSize={{ width: 0, height: 0 }}>
        {({ width }) => {
          if (width < 80) return null;
          const x = scaleLinear({ domain, range: [0, width] });
          const y = scaleLinear({ domain, range: [width, 0] });
          return (
            <svg
              role="img"
              aria-label={label}
              width={width}
              height={width}
              className="block overflow-visible"
            >
              <rect width={width} height={width} rx={8} fill="var(--card)" stroke="var(--rule)" />
              <line x2={width} y1={width} stroke="var(--ours-edge)" strokeWidth={6} strokeLinecap="round" />
              <line x2={width} y1={width} stroke="var(--ours-core)" strokeWidth={3.5} strokeLinecap="round" />
              {truth.points.map(([real, guess], at) => (
                <circle key={at} cx={x(real)} cy={y(guess)} r={3.4} fill="var(--ink)" fillOpacity={0.55} />
              ))}
              <text x={width - 12} y={width - 12} textAnchor="end" className="fill-soft text-[0.8125rem]">
                {`${t('welcome.truth.real')} →`}
              </text>
              <text x={12} y={22} className="fill-soft text-[0.8125rem]">
                {`↑ ${t('welcome.truth.guess')}`}
              </text>
            </svg>
          );
        }}
      </ParentSize>
    </div>
  );
}

/** What is made up and what is not, and where the code lies. */
export function Honest() {
  const t = useT();
  return (
    <section className="grid gap-x-14 gap-y-10 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr]">
      {(['made', 'real'] as const).map((side) => (
        <div key={side} className="grid content-start gap-3">
          <h2 className="text-2xl">{t(`welcome.${side}`)}</h2>
          <ul className="grid gap-2.5">
            {([1, 2, 3] as const).map((at) => (
              <li key={at} className="border-t pt-2.5">
                {t(`welcome.${side}.${at}`)}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div id="code" className="grid content-start gap-3">
        <h2 className="text-2xl">{t('welcome.code')}</h2>
        <ul className="grid gap-2.5">
          {(['api', 'web'] as const).map((part) => (
            <li key={part} className="border-t pt-2.5">
              <a
                href={CODE[part]}
                target="_blank"
                rel="noreferrer"
                className="group/code grid min-h-11 grid-cols-[1fr_auto] items-center gap-x-3 rounded-sm"
              >
                <span className="font-semibold underline-offset-4 group-hover/code:underline">
                  {t(`welcome.code.${part}`)}
                </span>
                <ArrowUpRight aria-hidden className="size-5 rtl:-scale-x-100" />
                <span dir="ltr" className="col-span-2 text-start text-sm text-soft rtl:text-end">
                  {t(`welcome.code.${part}.with`)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
