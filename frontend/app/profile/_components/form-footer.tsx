import type { ReactNode } from 'react';
import { StickyActionBar } from '@/components/sticky-action-bar';

// One size for the button that ends every account form: full width on a phone, right-aligned from lg.
export const FORM_BUTTON = 'h-12 w-full text-base font-bold lg:w-auto lg:min-w-48';

type FormFooterProps = Readonly<{ children: ReactNode; sticky?: boolean }>;

export function FormFooter({ children, sticky = false }: FormFooterProps) {
  return (
    <StickyActionBar active={sticky} className="lg:flex lg:justify-end">
      {children}
    </StickyActionBar>
  );
}
