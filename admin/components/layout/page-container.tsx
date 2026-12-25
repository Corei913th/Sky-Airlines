import type { ReactNode } from 'react';
import { Heading } from '@/components/ui/heading';

type PageContainerProps = Readonly<{
  children: ReactNode;
  pageTitle?: string;
  pageDescription?: string;
}>;

export default function PageContainer({
  children,
  pageTitle,
  pageDescription = '',
}: PageContainerProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col p-4 md:p-6">
      {pageTitle && (
        <div className="mb-6">
          <Heading title={pageTitle} description={pageDescription} />
        </div>
      )}
      {children}
    </div>
  );
}
