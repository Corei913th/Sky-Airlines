import { TravellerEntry } from './_components/traveller-entry';

export default async function TravellersPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  return <TravellerEntry id={id} />;
}
