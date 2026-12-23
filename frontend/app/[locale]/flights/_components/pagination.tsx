import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Pagination({
  page,
  count,
  onChange,
}: Readonly<{ page: number; count: number; onChange: (page: number) => void }>) {
  const t = useTranslations('common');
  const results = useTranslations('results');
  return (
    <nav aria-label={results('pages')} className="flex flex-wrap justify-center gap-2 pt-2">
      <Button
        variant="outline"
        className="size-11"
        aria-label={t('previousPage')}
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
      </Button>
      {Array.from({ length: count }, (_, index) => index + 1).map((number) => (
        <Button
          key={number}
          variant={number === page ? 'default' : 'outline'}
          className="size-11"
          aria-current={number === page ? 'page' : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </Button>
      ))}
      <Button
        variant="outline"
        className="size-11"
        aria-label={t('nextPage')}
        disabled={page === count}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight />
      </Button>
    </nav>
  );
}
