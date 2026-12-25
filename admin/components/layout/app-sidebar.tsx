'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Logo } from '@/components/layout/logo';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useNavGroups } from '@/hooks/use-nav';
import { NavUser } from './nav-user';
import { ROUTES } from '@/config/routes';

// Active = soft pill + medium weight + primary-coloured icon, as in the starter.
const ITEM_CLASS =
  'text-sidebar-foreground/80 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-active:hover:bg-sidebar-accent [&>svg]:text-sidebar-foreground/60 data-active:[&>svg:first-child]:text-sidebar-primary';
const RAIL_PADDING = 'group-data-[collapsible=icon]:px-1';

export function AppSidebar() {
  const t = useTranslations('app');
  const pathname = usePathname();
  const groups = useNavGroups();
  const { setOpenMobile } = useSidebar();
  const isActive = (url: string) =>
    url === ROUTES.overview ? pathname === url : pathname.startsWith(url);

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className={RAIL_PADDING}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              {/* The button shrinks every svg to 16px: these sizes have to win. */}
              <Logo className="size-9! shrink-0 group-data-[collapsible=icon]:size-8!" />
              <span className="grid leading-tight">
                <span className="truncate font-semibold">{t('name')}</span>
                <span className="text-muted-foreground truncate text-xs">{t('area')}</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="overflow-x-hidden">
        {groups.map((group) => (
          <SidebarGroup key={group.label} className={RAIL_PADDING}>
            <SidebarGroupLabel className="group-data-[collapsible=icon]:pointer-events-none">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => {
                const Icon = Icons[item.icon];
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      tooltip={item.title}
                      isActive={isActive(item.url)}
                      className={ITEM_CLASS}
                      onClick={() => setOpenMobile(false)}
                    >
                      <Icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className={RAIL_PADDING}>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
