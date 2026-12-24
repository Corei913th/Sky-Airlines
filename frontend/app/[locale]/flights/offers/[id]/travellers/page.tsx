import { TravellerEntry } from './_components/traveller-entry';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('travellers', { hidden: true });

export default async function TravellersPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <TravellerEntry id={id} />;
}
