import { BellRing, Ticket, Wallet } from 'lucide-react';
import type { AuthBenefit } from './auth-layout';

export const ACCOUNT_BENEFITS: AuthBenefit[] = [
  { icon: Ticket, label: 'ticket' },
  { icon: BellRing, label: 'reminder' },
  { icon: Wallet, label: 'payment' },
];
