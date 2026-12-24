import { PaymentReturn } from '@/app/[locale]/bookings/[id]/_components/payment-return';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('paymentReturn', { hidden: true });

export default async function PaymentReturnPage({
  params,
}: Readonly<{ params: Promise<{ bookingId: string }> }>) {
  const { bookingId } = await params;
  return <PaymentReturn bookingId={bookingId} />;
}
