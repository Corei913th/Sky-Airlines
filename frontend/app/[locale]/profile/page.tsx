import { IdentityCard } from './_components/identity-card';
import { PasswordCard } from './_components/password-card';
import { TravellersLinkCard } from './_components/travellers-link-card';

export default function ProfilePage() {
  return (
    <>
      <IdentityCard />
      <PasswordCard />
      <TravellersLinkCard />
    </>
  );
}
