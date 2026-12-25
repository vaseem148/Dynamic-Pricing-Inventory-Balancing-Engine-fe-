import { useNumberFormat } from '~/i18n';

/** Expected packs: 3.4, and 12 where the tenth means nothing any more. */
export function usePacks() {
  const few = useNumberFormat({ maximumFractionDigits: 1 });
  const many = useNumberFormat({ maximumFractionDigits: 0 });
  return { format: (packs: number) => (Math.abs(packs) < 9.95 ? few : many).format(packs) };
}
