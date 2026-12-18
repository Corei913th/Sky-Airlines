import { PaymentReturn } from '@/app/bookings/[id]/_components/payment-return';

export default async function PaymentReturnPage({
  params,
}: Readonly<{ params: Promise<{ bookingId: string }> }>) {
  const { bookingId } = await params;
  return <PaymentReturn bookingId={bookingId} />;
}
