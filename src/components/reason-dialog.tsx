import { type ReactNode, type SubmitEvent, useId, useState } from 'react';
import { useT } from '~/i18n';
import type { Api } from '~/lib/api/client';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { Field, Textarea } from './ui/field';
import { Select } from './ui/select';

export type Reason = NonNullable<Api['DecideProposals']['reason']>;
export type Why = { reason: Reason; note: string | null };
const REASONS: readonly Reason[] = ['too_risky', 'bad_moment', 'supplier_talks', 'customer_trust', 'other'];

type Props = {
  open: boolean;
  title: string;
  /** What will happen, in one or two sentences. */
  children: ReactNode;
  /** The words of the button. */
  send: string;
  onClose: () => void;
  onSend: (why: Why) => void;
};

/** A no, or a way back, says why. One choice is enough, and Enter sends it. */
export function ReasonDialog({ open, title, children, send, onClose, onSend }: Props) {
  const t = useT();
  const form = useId();
  const [reason, setReason] = useState<Reason>('too_risky');
  const [note, setNote] = useState('');
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    onSend({ reason, note: note.trim() || null });
    setNote('');
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(now) => {
        if (!now) onClose();
      }}
      title={title}
      description={children}
      footer={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" form={form} look="ink">
            {send}
          </Button>
        </>
      }
    >
      <form id={form} onSubmit={submit} className="grid gap-4">
        <Field label={t('prices.ask.reason')}>
          <Select
            data-autofocus
            className="w-full"
            value={reason}
            onValueChange={(value) => {
              setReason(value as Reason);
            }}
            options={REASONS.map((code) => ({ value: code, label: t(`terms.reason.${code}`) }))}
          />
        </Field>
        <Field label={t('prices.ask.note')} hint={t('prices.ask.noteHint')}>
          <Textarea
            rows={2}
            maxLength={280}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
            }}
          />
        </Field>
      </form>
    </Dialog>
  );
}
