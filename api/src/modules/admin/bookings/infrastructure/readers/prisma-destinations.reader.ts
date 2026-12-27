import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminDestination } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { DestinationsReader } from '../../application/queries/destinations.reader';

// Where any booking's first leg lands, each airport once.
const DESTINATIONS = Prisma.sql`
  SELECT f.code, min(f.name) AS name
  FROM (SELECT DISTINCT ON ("bookingId") "destinationCode" AS code, "destinationName" AS name
        FROM "BookingSlice" ORDER BY "bookingId", "departureAt") f
  GROUP BY f.code
  ORDER BY name`;

@Injectable()
export class PrismaDestinationsReader implements DestinationsReader {
  constructor(private readonly prisma: PrismaService) {}

  read(): Promise<AdminDestination[]> {
    return this.prisma.$queryRaw<AdminDestination[]>(DESTINATIONS);
  }
}
