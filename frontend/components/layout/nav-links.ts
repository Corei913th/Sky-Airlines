import { HelpCircle, Home, MapPin, Search, type LucideIcon } from 'lucide-react';
import type { NavLinkItem } from '@/hooks/use-active-section';
import { ROUTES } from '@/constants/routes';

// `name` is a key of the `nav` messages.
export const NAV_LINKS = [
  { name: 'home', href: '/', icon: Home },
  { name: 'flights', href: ROUTES.flights, icon: Search },
  { name: 'howItWorks', href: '/#how-it-works', icon: HelpCircle },
  { name: 'destinations', href: '/#destinations', icon: MapPin },
] as const satisfies readonly (NavLinkItem & { icon: LucideIcon })[];
