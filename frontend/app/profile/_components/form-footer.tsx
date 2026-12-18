import type { ReactNode } from 'react';
import { StickyActionBar } from '@/components/sticky-action-bar';

// One size for the button that ends every account form: full width on a phone, right-aligned from sm.
export const FORM_BUTTON = 'h-12 w-full text-base font-bold sm:w-auto sm:min-w-48';

type FormFooterProps = Readonly<{ children: ReactNode; sticky?: boolean }>;

export function FormFooter({ children, sticky = false }: FormFooterProps) {
  return (
    <div className="max-lg:min-h-12">
      <StickyActionBar active={sticky} className="sm:flex sm:justify-end">
        {children}
      </StickyActionBar>
    </div>
  );
}
