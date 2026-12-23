'use client';

import { useRouter } from '@/i18n/navigation';
import { Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { useToast } from '@/hooks/use-toast';

type OtherMethodNoticeProps = { bookingId: string; underWay: string };

export function OtherMethodNotice({ bookingId, underWay }: Readonly<OtherMethodNoticeProps>) {
  const router = useRouter();
  const toast = useToast();
  const { mutate, isPending } = useVerifyPayment();

  const verify = () =>
    mutate(bookingId, {
      onSuccess: ({ status }) => {
        if (status === 'PENDING')
          toast.info('Votre paiement est toujours en attente de confirmation.');
        else router.replace(ROUTES.booking(bookingId));
      },
      onError: () => toast.error('Vérification impossible pour le moment. Réessayez.'),
    });

  return (
    <div
      role="status"
      className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm shadow-sm"
    >
      <p className="flex items-center gap-2 font-medium">
        <Info aria-hidden className="size-5 shrink-0 text-primary" />
        Un paiement par {underWay} est déjà en cours.
      </p>
      <Button className="h-12 w-full text-base font-semibold" onClick={verify} disabled={isPending}>
        Vérifier mon paiement
      </Button>
    </div>
  );
}
