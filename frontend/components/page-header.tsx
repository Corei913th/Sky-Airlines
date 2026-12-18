import type { ReactNode } from 'react';

export function PageHeader({
  title,
  description,
  action,
}: Readonly<{ title: string; description: string; action?: ReactNode }>) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="max-w-2xl text-base text-muted-foreground">{description}</p>
      </div>
      {action}
    </header>
  );
}
