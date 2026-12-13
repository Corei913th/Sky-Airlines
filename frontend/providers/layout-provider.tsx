'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Breadcrumb } from '@/types/common';

interface LayoutContextType {
  breadcrumb: Breadcrumb[];
  isReloading: boolean;
  updateBreadcrumb: (value: Breadcrumb[]) => void;
  updateReloadingState: (value: boolean) => void;
}

const LayoutContext = createContext<LayoutContextType | null>(null);

export function LayoutProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [breadcrumb, setBreadcrumb] = useState<Breadcrumb[]>([]);
  const [isReloading, setIsReloading] = useState(false);

  const value = useMemo(
    () => ({
      breadcrumb,
      isReloading,
      updateBreadcrumb: setBreadcrumb,
      updateReloadingState: setIsReloading,
    }),
    [breadcrumb, isReloading],
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}

export function useLayoutContext() {
  const context = useContext(LayoutContext);
  if (!context) throw new Error('useLayoutContext must be used within a LayoutProvider');
  return context;
}
