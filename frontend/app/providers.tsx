'use client';

import { useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { ThemeProvider } from 'next-themes';
import { MotionConfig } from 'framer-motion';
import { NetworkNotice } from '@/components/network-notice';
import { Toaster } from '@/components/ui/sonner';
import { makeQueryClient } from '@/lib/query-client';
import { AuthProvider } from '@/providers/auth-provider';
import { LayoutProvider } from '@/providers/layout-provider';

/**
 * Booking domain state (search/passengers/payment) is deferred to the bookings
 * feature session — nothing here depends on it yet.
 */
export function Providers({ children }: Readonly<{ children: ReactNode }>) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <MotionConfig reducedMotion="user">
            <AuthProvider>
              <LayoutProvider>{children}</LayoutProvider>
            </AuthProvider>
          </MotionConfig>
          <Toaster richColors closeButton position="top-center" />
          <NetworkNotice />
        </ThemeProvider>
      </NuqsAdapter>
    </QueryClientProvider>
  );
}
