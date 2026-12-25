import type { CSSProperties, ReactNode } from 'react';
import { cookies } from 'next/headers';
import KBar from '@/components/kbar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Header } from '@/components/layout/header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { SessionGate } from './session-gate';

// The value the sidebar's cookie takes when it was left closed.
const CLOSED = String(false);

export default async function DashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  const defaultOpen = (await cookies()).get('sidebar_state')?.value !== CLOSED;

  return (
    <SessionGate>
      <KBar>
        <SidebarProvider
          defaultOpen={defaultOpen}
          className="h-dvh"
          style={{ '--sidebar-width-icon': '2.375rem' } as CSSProperties}
        >
          <AppSidebar />
          <SidebarInset className="md:ring-foreground/10 min-h-0 min-w-0 overflow-hidden md:ring-1 md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-0.5">
            <Header />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
      </KBar>
    </SessionGate>
  );
}
