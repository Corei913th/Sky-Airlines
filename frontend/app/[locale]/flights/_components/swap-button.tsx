import { useTranslations } from 'next-intl';
import { ArrowLeftRight } from 'lucide-react';

// On a phone the button floats on the line between the two airports instead of taking a row.
export function SwapButton({ onClick }: Readonly<{ onClick: () => void }>) {
  const t = useTranslations('search');
  return (
    <div className="relative z-10 flex h-0 items-center justify-end pr-4 sm:-mx-5 sm:h-auto sm:justify-center sm:p-0">
      <button
        type="button"
        onClick={onClick}
        aria-label={t('swap')}
        className="flex size-11 items-center justify-center rounded-full border-2 bg-white text-[#0b1b3a] shadow-md transition-all hover:bg-slate-200 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95 motion-reduce:transition-none"
      >
        <ArrowLeftRight aria-hidden className="size-5 rotate-90 sm:rotate-0" />
      </button>
    </div>
  );
}
