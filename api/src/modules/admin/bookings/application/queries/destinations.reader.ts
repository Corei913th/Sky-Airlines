import type { AdminDestination } from '@sky-airlines/contracts';

/** What the bookings list can be filtered by. */
export abstract class DestinationsReader {
  /**
   * Lists the airports the bookings fly to.
   *
   * @returns {Promise<AdminDestination[]>} Each first leg's destination once, by name.
   */
  abstract read(): Promise<AdminDestination[]>;
}
