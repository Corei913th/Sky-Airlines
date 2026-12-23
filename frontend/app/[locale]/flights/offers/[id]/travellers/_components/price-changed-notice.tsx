import { Link } from '@/i18n/navigation';
import type { Money } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';

type PriceChangedNoticeProps = Readonly<{
  before: Money;
  after: Money;
  resultsHref: string;
  disabled: boolean;
  onAccept: () => void;
}>;

export function PriceChangedNotice({
  before,
  after,
  resultsHref,
  disabled,
  onAccept,
}: PriceChangedNoticeProps) {
  const show = useDisplayAmount();
  return (
    <div
      role="alert"
      className="animate-in space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 duration-200 fade-in slide-in-from-top-1 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <p className="font-semibold">
        Le prix a changé : {formatMoney(show(before))} → {formatMoney(show(after))}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" className="h-12" disabled={disabled} onClick={onAccept}>
          Accepter {formatMoney(show(after))}
        </Button>
        <Button
          variant="outline"
          className="h-12"
          nativeButton={false}
          render={<Link href={resultsHref} />}
        >
          Retour aux résultats
        </Button>
      </div>
    </div>
  );
}
