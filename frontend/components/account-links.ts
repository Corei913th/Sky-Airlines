import { Plane, User, Users } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export const ACCOUNT_LINKS = [
  { label: 'Mes voyages', href: ROUTES.bookings, icon: Plane },
  { label: 'Mon compte', href: ROUTES.profile, icon: User },
  { label: 'Mes voyageurs', href: ROUTES.profileTravellers, icon: Users },
] as const;
