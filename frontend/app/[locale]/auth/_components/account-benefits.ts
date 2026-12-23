import { BellRing, Ticket, Wallet } from 'lucide-react';
import type { AuthBenefit } from './auth-layout';

export const ACCOUNT_BENEFITS: AuthBenefit[] = [
  { icon: Ticket, label: 'Votre billet électronique par e-mail, une fois le vol confirmé' },
  { icon: BellRing, label: 'Un rappel par e-mail 48 h puis 3 h avant chaque départ' },
  { icon: Wallet, label: 'Le paiement par Mobile Money ou par carte' },
];
