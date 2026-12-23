import { useTranslations } from 'next-intl';
import { CreditCard } from 'lucide-react';
import type { Money } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { StickyActionBar } from '@/components/sticky-action-bar';
import { formatMoney } from '@/lib/format-money';
import { DebitNotice } from './debit-notice';

type PayButtonProps = { total: Money; pending: boolean; redirecting: boolean };

export function PayButton({ total, pending, redirecting }: Readonly<PayButtonProps>) {
  const t = useTranslations('pay');
  const common = useTranslations('common');
  return (
    <>
      <DebitNotice total={total} />
      <StickyActionBar>
        <PendingButton
          pending={pending}
          pendingLabel={t(redirecting ? 'redirecting' : 'paying')}
          className="h-12 text-base font-bold"
        >
          {common('pay', { amount: formatMoney(total) })}
          <CreditCard aria-hidden className="size-5" />
        </PendingButton>
      </StickyActionBar>
    </>
  );
}
