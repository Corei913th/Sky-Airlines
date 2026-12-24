import { OfferReview } from './_components/offer-review';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('offer', { hidden: true });

export default async function OfferPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <OfferReview id={id} />;
}
