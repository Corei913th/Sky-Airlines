import { HelpCircle, Home, MapPin, Search, type LucideIcon } from 'lucide-react';
import type { NavLinkItem } from '@/hooks/use-active-section';
import { ROUTES } from '@/constants/routes';

export const NAV_LINKS: (NavLinkItem & { icon: LucideIcon })[] = [
  { name: 'Accueil', href: '#', icon: Home },
  { name: 'Vols', href: ROUTES.flights, icon: Search },
  { name: 'Comment ça marche', href: '#how-it-works', icon: HelpCircle },
  { name: 'Destinations', href: '#destinations', icon: MapPin },
];
