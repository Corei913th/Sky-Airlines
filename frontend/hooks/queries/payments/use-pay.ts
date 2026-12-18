'use client';

import { useMutation } from '@tanstack/react-query';
import type { PayDto } from '@sky-airlines/contracts';
import { paymentService } from '@/lib/payment-service';

export function usePay() {
  return useMutation({
    mutationFn: ({ bookingId, dto }: { bookingId: string; dto: PayDto }) =>
      paymentService.pay(bookingId, dto),
  });
}
