import { BookingStatus } from './_components/booking-status';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('booking', { hidden: true });

export default async function BookingPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <BookingStatus id={id} />;
}
