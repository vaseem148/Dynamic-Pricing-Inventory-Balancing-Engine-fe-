import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { Chip } from '../ui/chip';

const TONE = { open: 'tag', approved: 'gain', rejected: 'plain', over: 'line' } as const;

export function StateChip({ state }: { state: Api['MarkdownRow']['state'] }) {
  const t = useT();
  return <Chip tone={TONE[state]}>{t(`fresh.state.${state}`)}</Chip>;
}
