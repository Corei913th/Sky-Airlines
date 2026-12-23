import { Plane, User, Users } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export const ACCOUNT_LINKS = [
  { label: 'trips', href: ROUTES.bookings, icon: Plane },
  { label: 'account', href: ROUTES.profile, icon: User },
  { label: 'travellers', href: ROUTES.profileTravellers, icon: Users },
] as const;
