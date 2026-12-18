import { BadgeCheck } from 'lucide-react';
import type { User } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';

export function IdentityEmail({ user }: Readonly<{ user: User | null }>) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">Adresse e-mail</p>
      <div className="flex min-h-11 items-center gap-2 rounded-lg border bg-muted/50 px-3 text-base">
        <span className="truncate">{user?.email}</span>
        {user?.emailVerified && (
          <Badge variant="secondary">
            <BadgeCheck aria-hidden="true" />
            Vérifiée
          </Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Votre adresse e-mail ne peut pas être modifiée.
      </p>
    </div>
  );
}
