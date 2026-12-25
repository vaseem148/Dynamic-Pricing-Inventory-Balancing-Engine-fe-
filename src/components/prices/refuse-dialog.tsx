import { useT } from '~/i18n';
import { ReasonDialog, type Why } from '../reason-dialog';

type Props = {
  /** How many prices; none keeps the question closed. */
  count: number;
  onClose: () => void;
  onRefuse: (why: Why) => void;
};

/** Why not? */
export function RefuseDialog({ count, onClose, onRefuse }: Props) {
  const t = useT();
  const some = Math.max(1, count);
  return (
    <ReasonDialog
      open={count > 0}
      title={t('prices.ask.title', { count: some })}
      send={t('prices.ask.do', { count: some })}
      onClose={onClose}
      onSend={onRefuse}
    >
      {t('prices.ask.why')}
    </ReasonDialog>
  );
}
