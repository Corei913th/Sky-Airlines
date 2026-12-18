import type { ReactNode } from 'react';

type SectionCardProps = Readonly<{
  step: number;
  title: string;
  hint?: string;
  children: ReactNode;
}>;

export function SectionCard({ step, title, hint, children }: SectionCardProps) {
  return (
    <section
      aria-label={title}
      className="rounded-2xl border bg-card shadow-sm transition-shadow focus-within:shadow-md"
    >
      <header className="flex items-center gap-3 border-b px-4 py-4 sm:px-6">
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
        >
          {step}
        </span>
        <div>
          <h2 className="text-lg leading-tight font-semibold">{title}</h2>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
      </header>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}
