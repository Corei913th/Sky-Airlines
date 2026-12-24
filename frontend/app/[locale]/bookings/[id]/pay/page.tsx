import { PaymentPage } from '../_components/payment-page';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('pay', { hidden: true });

export default async function PayPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <PaymentPage id={id} />;
}
