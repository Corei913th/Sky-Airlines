import { BookingStatus } from './_components/booking-status';

export default async function BookingPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <BookingStatus id={id} />;
}
