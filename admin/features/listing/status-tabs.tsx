import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { useTranslations } from 'next-intl';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ALL = 'all';

type StatusTabsProps = Readonly<{
  statuses: readonly string[];
  /** The messages group naming each status. */
  labels: 'status' | 'attempt';
}>;

/** The list's status filter, written in the URL so the address says what is on screen. */
export function StatusTabs({ statuses, labels }: StatusTabsProps) {
  const t = useTranslations();
  const [{ status }, setUrl] = useQueryStates({ status: parseAsString, page: parseAsInteger });

  return (
    <Tabs
      value={status ?? ALL}
      onValueChange={(value) =>
        setUrl({ status: value === ALL ? null : String(value), page: null })
      }
      className="mb-4 max-w-full overflow-x-auto overflow-y-hidden"
    >
      <TabsList>
        {[ALL, ...statuses].map((value) => (
          <TabsTrigger key={value} value={value}>
            {value === ALL ? t('table.all') : t(`${labels}.${value}`)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
