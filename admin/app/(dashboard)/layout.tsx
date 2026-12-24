'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AppSidebar } from '@/components/app-sidebar';
import { Preferences } from '@/components/preferences';
import { Failed, Loading } from '@/components/states';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useSession } from '@/lib/session';

// The API refuses anyone who is not staff; this only spares them an empty screen.
export default function DashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const { data: user, isError, refetch } = useSession();

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  if (!user) {
    return <main className="p-6">{isError ? <Failed onRetry={refetch} /> : <Loading />}</main>;
  }

  return (
    <SidebarProvider>
      <AppSidebar email={user.email} />
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b px-4">
          <SidebarTrigger />
          <Preferences />
        </header>
        <div className="space-y-6 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
