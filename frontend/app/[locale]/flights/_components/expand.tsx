'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export function Expand({ open, children }: Readonly<{ open: boolean; children: React.ReactNode }>) {
  // Height is not a transform: MotionConfig's reducedMotion would still animate it.
  const reduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25, ease: 'easeOut' }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
