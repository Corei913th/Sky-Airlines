'use client';

import { useTranslations } from 'next-intl';
import type { Tone } from './status-tone';
import { ToneBadge } from './tone-badge';

// Anything not listed is still under way.
const TONES: Partial<Record<string, Tone>> = {
  SUCCEEDED: 'success',
  FAILED: 'danger',
  CANCELLED: 'neutral',
};

export function AttemptBadge({ status }: Readonly<{ status: string }>) {
  const t = useTranslations('attempt');
  return <ToneBadge tone={TONES[status] ?? 'warning'}>{t(status)}</ToneBadge>;
}
