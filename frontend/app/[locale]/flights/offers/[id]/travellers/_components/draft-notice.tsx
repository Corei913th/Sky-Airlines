import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export function DraftNotice({ onClear }: Readonly<{ onClear: () => void }>) {
  const t = useTranslations('travellers');
  return (
    <div
      role="status"
      className="flex animate-in items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2 text-sm duration-200 fade-in motion-reduce:animate-none"
    >
      <p>{t('kept')}</p>
      <Button type="button" variant="ghost" className="h-12 shrink-0" onClick={onClear}>
        {t('clear')}
      </Button>
    </div>
  );
}
