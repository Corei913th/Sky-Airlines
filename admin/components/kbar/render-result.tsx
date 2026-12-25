import { KBarResults, useMatches } from 'kbar';
import { useTranslations } from 'next-intl';
import ResultItem from './result-item';

export default function RenderResults() {
  const { results, rootActionId } = useMatches();
  const t = useTranslations('table');

  if (!results.length) {
    return (
      <div className="text-muted-foreground flex h-full items-center justify-center px-4 text-center text-sm">
        {t('noResults')}
      </div>
    );
  }

  return (
    <KBarResults
      items={results}
      onRender={({ item, active }) =>
        typeof item === 'string' ? (
          <div className="text-muted-foreground px-4 pt-3 pb-1 text-xs font-medium tracking-wider uppercase">
            {item}
          </div>
        ) : (
          <ResultItem action={item} active={active} currentRootActionId={rootActionId ?? ''} />
        )
      }
    />
  );
}
