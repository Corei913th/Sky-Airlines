'use client';

import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function LoadingFlights({ message, rows }: Readonly<{ message: string; rows: number }>) {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="space-y-2 py-2 text-center">
        <div className="relative mx-auto h-6 max-w-xs overflow-hidden">
          <span className="absolute inset-x-0 top-1/2 border-t border-dashed" />
          <motion.div
            className="relative w-full"
            animate={{ x: ['0%', '100%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Plane aria-hidden className="-ml-3 size-6 rotate-45 text-primary" />
          </motion.div>
        </div>
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-36 w-full rounded-xl motion-reduce:animate-none" />
      ))}
    </div>
  );
}
