import { OfferReview } from './_components/offer-review';

export default async function OfferPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <OfferReview id={id} />;
}
