import { PaymentStatus, Prisma } from '@prisma/client';
import { BookingPayment } from '@sky-airlines/contracts';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';

// Column `payment`. Paid wins over an attempt under way, which wins over refused attempts.
export const PAYMENT_STATE = Prisma.sql`
  CASE
    WHEN EXISTS (SELECT 1 FROM "Payment" p WHERE p."bookingId" = b.id
                 AND p.status = ${PaymentStatus.SUCCEEDED}::"PaymentStatus") THEN ${BookingPayment.PAID}
    WHEN EXISTS (SELECT 1 FROM "Payment" p JOIN "PaymentAttempt" a ON a."paymentId" = p.id
                 WHERE p."bookingId" = b.id AND a.status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)}))
      THEN ${BookingPayment.UNDER_WAY}
    WHEN EXISTS (SELECT 1 FROM "Payment" p JOIN "PaymentAttempt" a ON a."paymentId" = p.id
                 WHERE p."bookingId" = b.id) THEN ${BookingPayment.FAILED}
    ELSE ${BookingPayment.NONE}
  END`;

// Columns `route` ("DLA → CDG, CDG → DLA"), `airports`, `airlines` and `departingAt`, in flying order.
// LATERAL: computed per booking, so a round trip stays on one line.
export const ITINERARY = Prisma.sql`
  LEFT JOIN LATERAL (
    SELECT string_agg(s."originCode" || ' → ' || s."destinationCode", ', ' ORDER BY s."departureAt") AS route,
           string_agg(s."originName" || ' → ' || s."destinationName", ', ' ORDER BY s."departureAt") AS airports,
           min(s."departureAt") AS "departingAt",
           (SELECT json_agg(DISTINCT jsonb_build_object(
                     'code', g."marketingCarrierCode",
                     'name', COALESCE(g."marketingCarrierName", g."marketingCarrierCode")))
            FROM "BookingSegment" g JOIN "BookingSlice" x ON x.id = g."sliceId"
            WHERE x."bookingId" = b.id) AS airlines
    FROM "BookingSlice" s WHERE s."bookingId" = b.id
  ) itinerary ON TRUE`;
