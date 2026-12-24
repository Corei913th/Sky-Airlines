import { TravellersPage } from './_components/travellers-page';
import { pageMetadata } from '@/lib/page-metadata';

export const generateMetadata = pageMetadata('profileTravellers', { hidden: true });

export default function ProfileTravellersPage() {
  return <TravellersPage />;
}
