import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Phone: sticky bar under the thumb. From lg: the button sits in the form.
export function SearchSubmitBar() {
  const t = useTranslations('search');
  return (
    <div className="fixed inset-x-0 bottom-[var(--bottom-nav,0px)] z-40 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:pb-0 lg:backdrop-blur-none">
      <Button
        type="submit"
        className="h-12 w-full rounded-lg text-base font-bold shadow-md active:scale-[0.98] motion-reduce:active:scale-100 lg:bg-white lg:text-[#0b1b3a] lg:hover:bg-slate-200"
      >
        <Search className="size-5" />
        {t('submitFlights')}
      </Button>
    </div>
  );
}
