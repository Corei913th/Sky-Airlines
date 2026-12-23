import { CreditCard } from 'lucide-react';
import type { Money } from '@sky-airlines/contracts';
import { PendingButton } from '@/components/pending-button';
import { StickyActionBar } from '@/components/sticky-action-bar';
import { formatMoney } from '@/lib/format-money';
import { DebitNotice } from './debit-notice';

type PayButtonProps = { total: Money; pending: boolean; redirecting: boolean };

export function PayButton({ total, pending, redirecting }: Readonly<PayButtonProps>) {
  return (
    <>
      <DebitNotice total={total} />
      <StickyActionBar>
        <PendingButton
          pending={pending}
          pendingLabel={
            redirecting ? 'Redirection vers la page de paiement…' : 'Paiement en cours…'
          }
          className="h-12 text-base font-bold"
        >
          Payer {formatMoney(total)}
          <CreditCard aria-hidden className="size-5" />
        </PendingButton>
      </StickyActionBar>
    </>
  );
}
