import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function PersonAvatar({ name, detail }: Readonly<{ name: string; detail: string }>) {
  return (
    <span className="flex min-w-0 items-center gap-3 text-left">
      <Avatar className="size-8 rounded-lg">
        <AvatarFallback className="rounded-lg text-xs">{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="grid min-w-0 leading-tight">
        <span className="truncate text-sm font-medium">{name}</span>
        {detail !== name && (
          <span className="text-muted-foreground truncate text-xs">{detail}</span>
        )}
      </span>
    </span>
  );
}
