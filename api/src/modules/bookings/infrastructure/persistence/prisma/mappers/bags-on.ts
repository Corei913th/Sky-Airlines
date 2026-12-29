import { type Prisma, ServiceType } from '@prisma/client';
import type { BagMetadata } from './bag-service-row';
import { BAGGAGE_FROM_DB } from './baggage-type.map';

type Rows = Prisma.BookingGetPayload<{ include: { passengers: true; services: true } }>;

// The bags of one flight in the travellers' order; the key is absent when there is none.
export function bagsOn(segmentId: string, { passengers, services }: Rows) {
  const bags = passengers.flatMap((p) =>
    services
      .filter((s) => s.type === ServiceType.BAGGAGE && s.passengerId === p.id)
      .flatMap((s) => {
        const metadata = s.metadata as BagMetadata | null;
        return metadata?.segmentIds.includes(segmentId)
          ? [
              {
                traveller: `${p.firstName} ${p.lastName}`,
                type: BAGGAGE_FROM_DB[s.baggageType ?? 'CHECKED'],
                quantity: s.quantity,
                maxWeightKg: metadata.maxWeightKg,
              },
            ]
          : [];
      }),
  );
  return bags.length > 0 ? { bags } : {};
}
