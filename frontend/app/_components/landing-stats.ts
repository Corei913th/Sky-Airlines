import { ShieldCheck, Globe2, HeadphonesIcon, Star } from 'lucide-react';

// The one source of truth for trust numbers on the landing page — shared by the hero and the
// testimonials section so they never contradict each other (the old app had two different sets).
export const LANDING_STATS = [
  { icon: Globe2, value: '150+', label: 'Compagnies partenaires' },
  { icon: Star, value: '4,9/5', label: 'Note moyenne clients' },
  { icon: ShieldCheck, value: '100%', label: 'Paiement sécurisé' },
  { icon: HeadphonesIcon, value: '24/7', label: 'Support client' },
] as const;
