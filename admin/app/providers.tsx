'use client';

import { useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { ActiveThemeProvider } from '@/components/themes/active-theme';
import ThemeProvider from '@/components/themes/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { makeQueryClient } from '@/lib/query-client';

export function Providers({ theme, children }: Readonly<{ theme?: string; children: ReactNode }>) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <NuqsAdapter>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
        enableColorScheme
      >
        <ActiveThemeProvider initialTheme={theme}>
          <QueryClientProvider client={queryClient}>
            {children}
            <Toaster richColors closeButton position="top-center" />
          </QueryClientProvider>
        </ActiveThemeProvider>
      </ThemeProvider>
    </NuqsAdapter>
  );
}
