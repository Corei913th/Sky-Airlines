import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MENU_ACCOUNT_LINKS } from '@/components/layout/header-account-links';

type HeaderAccountMenuProps = { email: string; initial: string; onLogout: () => void };

export function HeaderAccountMenu({ email, initial, onLogout }: Readonly<HeaderAccountMenuProps>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none" />
        }
      >
        <Avatar className="size-8 bg-primary">
          <AvatarFallback className="bg-transparent text-sm font-semibold text-primary-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>
        <span className="max-w-32 truncate text-sm font-medium text-foreground">{email}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
          {MENU_ACCOUNT_LINKS.map(({ label, href, icon: Icon }) => (
            <DropdownMenuItem key={href} render={<Link href={href} />} className="min-h-10">
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={onLogout}
          className="min-h-10 text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          <LogOut aria-hidden="true" />
          Déconnexion
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
