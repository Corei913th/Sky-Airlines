import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const TONES = {
  neutral: 'bg-primary/10 text-primary',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
} as const;

type OutcomeBlockProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  heading?: 'h1' | 'h2';
  tone?: keyof typeof TONES;
  children?: ReactNode;
};

export function OutcomeBlock({
  icon: Icon,
  title,
  description,
  heading: Heading = 'h1',
  tone = 'neutral',
  children,
}: Readonly<OutcomeBlockProps>) {
  return (
    <section className="space-y-4 rounded-xl border bg-card p-4 text-center shadow-sm sm:p-6">
      <div
        className={cn('mx-auto flex size-16 items-center justify-center rounded-full', TONES[tone])}
      >
        <Icon aria-hidden className="size-8" />
      </div>
      <Heading className="text-2xl font-bold sm:text-3xl">{title}</Heading>
      {description && <p className="text-base text-foreground">{description}</p>}
      {children && <div className="mx-auto flex max-w-sm flex-col gap-2">{children}</div>}
    </section>
  );
}
