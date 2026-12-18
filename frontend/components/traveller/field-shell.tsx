import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

type FieldShellProps = Readonly<{
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}>;

export function FieldShell({ label, htmlFor, hint, error, children }: FieldShellProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor} className={error ? 'text-destructive' : undefined}>
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
