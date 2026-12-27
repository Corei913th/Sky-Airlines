import { AuditAction } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { TONE_CLASS, type Tone } from '@/components/status-tone';

// Red is what cannot be undone or gives money back.
const TONES: Record<AuditAction, Tone> = {
  [AuditAction.BOOKING_CANCELLED]: 'danger',
  [AuditAction.REFUND_RECORDED]: 'danger',
  [AuditAction.ACCOUNT_CLOSED]: 'warning',
  [AuditAction.ACCOUNT_REOPENED]: 'success',
  [AuditAction.ROLE_CHANGED]: 'warning',
  [AuditAction.CASE_HANDLED]: 'neutral',
};

export function ActionBadge({ action }: Readonly<{ action: AuditAction }>) {
  const t = useTranslations('journal.actions');

  return (
    <Badge variant="outline" className={TONE_CLASS[TONES[action]]}>
      {t(action)}
    </Badge>
  );
}
