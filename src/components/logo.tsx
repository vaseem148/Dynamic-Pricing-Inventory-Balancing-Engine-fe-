import { useT } from '~/i18n';
import { cn } from '~/lib/cn';

/** The sign of Thaman: a yellow shelf label with a rising price and the bars of its code. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)}>
      <rect x="1" y="4" width="30" height="24" rx="4.5" fill="#10151b" />
      <rect x="3.5" y="6.500" width="25" height="19" rx="2" fill="#ffd60a" />
      <path
        d="M7 22v-5M11 22v-8M15 22v-6M19 22v-10M23.500 22V10"
        stroke="#10151b"
        strokeWidth="2.6"
        fill="none"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const t = useT();
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-[1.375rem] leading-none font-extrabold tracking-[-0.03em] [font-stretch:118%] [[lang=ar]_&]:tracking-normal">
        {t('app.name')}
      </span>
    </span>
  );
}
